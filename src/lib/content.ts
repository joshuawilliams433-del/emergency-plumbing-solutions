import "server-only";

import { unstable_cache } from "next/cache";
import { query } from "./db";
import { mergeSettings, normaliseContent } from "./defaults";
import type {
  Enquiry,
  NavCounty,
  PageContent,
  PageKind,
  PageRecord,
  PublicPage,
  SiteJob,
  SiteSettings,
} from "./types";

/*
 * Reading and saving the Emergency Plumbing Solutions content.
 * Public pages use the cached readers; the admin panel reads fresh.
 * Saving anything clears the "eps" cache tag (see admin actions).
 */

export const EPS_TAG = "eps";

type PageRow = {
  id: string;
  kind: PageKind;
  county: string;
  slug: string;
  path: string;
  draft: PageContent;
  live: PageContent | null;
  live_path: string | null;
  published: boolean;
  needs_review: boolean;
  position: number;
  updated_at: string | Date;
  published_at: string | Date | null;
};

const iso = (value: string | Date | null) =>
  value === null ? null : new Date(value).toISOString();

function toRecord(row: PageRow): PageRecord {
  return {
    id: row.id,
    kind: row.kind,
    county: row.county,
    slug: row.slug,
    path: row.path,
    draft: normaliseContent(row.kind, row.draft),
    live: row.live ? normaliseContent(row.kind, row.live) : null,
    livePath: row.live_path,
    published: row.published,
    needsReview: row.needs_review,
    position: row.position,
    updatedAt: iso(row.updated_at)!,
    publishedAt: iso(row.published_at),
  };
}

/* ---------------- Settings ---------------- */

export async function readSettings(): Promise<SiteSettings> {
  const rows = await query<{ data: SiteSettings }>("SELECT data FROM settings WHERE site = 'eps'");
  return mergeSettings(rows[0]?.data);
}

export async function writeSettings(settings: SiteSettings): Promise<void> {
  await query(
    `INSERT INTO settings (site, data, updated_at) VALUES ('eps', $1, now())
     ON CONFLICT (site) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [JSON.stringify(settings)]
  );
}

/* ---------------- Pages ---------------- */

const ORDER = "ORDER BY CASE kind WHEN 'home' THEN 0 WHEN 'county' THEN 1 ELSE 2 END, position, county, path";

export async function listPages(): Promise<PageRecord[]> {
  const rows = await query<PageRow>(`SELECT * FROM pages ${ORDER}`);
  return rows.map(toRecord);
}

export async function readPage(id: string): Promise<PageRecord | null> {
  const rows = await query<PageRow>("SELECT * FROM pages WHERE id = $1", [id]);
  return rows[0] ? toRecord(rows[0]) : null;
}

export async function pathTaken(path: string, exceptId = ""): Promise<boolean> {
  const rows = await query(
    "SELECT id FROM pages WHERE (path = $1 OR live_path = $1) AND id <> $2",
    [path, exceptId]
  );
  return rows.length > 0;
}

export async function saveDraft(id: string, content: PageContent): Promise<void> {
  await query("UPDATE pages SET draft = $2, updated_at = now() WHERE id = $1", [id, JSON.stringify(content)]);
}

/* ---------------- Public (cached) ---------------- */

async function loadLive(): Promise<PublicPage[]> {
  const rows = await query<PageRow>(
    `SELECT * FROM pages WHERE published = true AND live IS NOT NULL ${ORDER}`
  );
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    county: row.county,
    path: row.live_path || row.path,
    content: normaliseContent(row.kind, row.live),
  }));
}

async function loadRedirects(): Promise<Record<string, string>> {
  const rows = await query<{ from_path: string; to_path: string }>("SELECT from_path, to_path FROM redirects");
  return Object.fromEntries(rows.map((row) => [row.from_path, row.to_path]));
}

const cachedLive = unstable_cache(loadLive, ["eps-live-v1"], { tags: [EPS_TAG], revalidate: 3600 });
const cachedSettings = unstable_cache(readSettings, ["eps-settings-v1"], { tags: [EPS_TAG], revalidate: 3600 });
const cachedRedirects = unstable_cache(loadRedirects, ["eps-redirects-v1"], { tags: [EPS_TAG], revalidate: 3600 });
const cachedJobs = unstable_cache(() => readJobs(), ["eps-jobs-v1"], { tags: [EPS_TAG], revalidate: 3600 });

export async function getSettings(): Promise<SiteSettings> {
  try {
    return await cachedSettings();
  } catch (error) {
    console.error("Settings unavailable:", error);
    return mergeSettings(null);
  }
}

export async function getLivePages(): Promise<PublicPage[]> {
  try {
    return await cachedLive();
  } catch (error) {
    console.error("Pages unavailable:", error);
    return [];
  }
}

export async function getLivePage(path: string): Promise<PublicPage | null> {
  return (await getLivePages()).find((page) => page.path === path) ?? null;
}

export async function getRedirect(path: string): Promise<string | null> {
  try {
    const map = await cachedRedirects();
    let target = map[path];
    // Follow a chain of renames, but never loop.
    for (let hops = 0; target && map[target] && hops < 5; hops += 1) target = map[target];
    return target ?? null;
  } catch {
    return null;
  }
}

/** Counties and their towns, for menus and link lists. */
export function buildNav(pages: Pick<PublicPage, "kind" | "county" | "path" | "content">[]): NavCounty[] {
  return pages
    .filter((page) => page.kind === "county")
    .map((county) => ({
      name: county.content.name,
      path: county.path,
      towns: pages
        .filter((page) => page.kind === "town" && page.county === county.county)
        .map((town) => ({ name: town.content.name, path: town.path })),
    }));
}

/** Our counties plus the linked sister website (Oxfordshire), for menus and link lists. */
export function fullNav(
  pages: Pick<PublicPage, "kind" | "county" | "path" | "content">[],
  settings: SiteSettings
): NavCounty[] {
  const nav = buildNav(pages);
  const linked = settings.linkedSite;
  if (linked.show && linked.url) {
    nav.push({
      name: linked.county || linked.name,
      path: linked.url,
      external: true,
      towns: linked.links.filter((link) => link.name && link.url).map((link) => ({ name: link.name, path: link.url })),
    });
  }
  return nav;
}

/* ---------------- Jobs ---------------- */

export async function readJobs(): Promise<SiteJob[]> {
  const rows = await query<{ data: SiteJob }>("SELECT data FROM jobs ORDER BY position, id");
  return rows.map((row) => row.data);
}

export async function writeJobs(jobs: SiteJob[]): Promise<void> {
  // Small list: rewrite positions in one go.
  await query("DELETE FROM jobs WHERE NOT (id = ANY($1::text[]))", [jobs.map((job) => job.id)]);
  for (const [position, job] of jobs.entries()) {
    await query(
      `INSERT INTO jobs (id, data, position) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, position = EXCLUDED.position`,
      [job.id, JSON.stringify(job), position]
    );
  }
}

export async function getLiveJobs(): Promise<SiteJob[]> {
  try {
    return (await cachedJobs()).filter((job) => job.published);
  } catch (error) {
    console.error("Jobs unavailable:", error);
    return [];
  }
}

/* ---------------- Enquiries ---------------- */

type EnquiryRow = Omit<Enquiry, "createdAt"> & { created_at: string | Date };

export async function addEnquiry(input: Omit<Enquiry, "id" | "createdAt" | "read" | "emailed">): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO enquiries (name, phone, email, postcode, message, page)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [input.name, input.phone, input.email, input.postcode, input.message, input.page]
  );
  return rows[0].id;
}

export async function markEmailed(id: number): Promise<void> {
  await query("UPDATE enquiries SET emailed = true WHERE id = $1", [id]);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const rows = await query<EnquiryRow>("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 300");
  return rows.map(({ created_at, ...rest }) => ({ ...rest, createdAt: iso(created_at)! }));
}
