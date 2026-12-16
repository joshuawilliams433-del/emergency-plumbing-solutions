"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { attemptLogin, requireAdmin, signOut } from "../../lib/auth";
import { canPublish, localText, runChecks, slugFromName, type OtherPage } from "../../lib/checks";
import {
  EPS_TAG,
  listPages,
  pathTaken,
  readJobs,
  readPage,
  readSettings,
  saveDraft,
  writeJobs,
  writeSettings,
} from "../../lib/content";
import { query } from "../../lib/db";
import { mergeSettings, normaliseContent } from "../../lib/defaults";
import { imageStorageReady, isOwnImage, processAndStore, removeImages, storeOriginal } from "../../lib/images";
import { downloadCommons, searchCommons, type FreePhoto } from "../../lib/free-photos";
import { isWikimediaUrl } from "../../lib/seed-photos";
import {
  deleteOxonPhotos,
  isOxonTown,
  oxonTownName,
  oxonWritable,
  readOxonJobs,
  saveOxonPhoto,
  writeOxonJobs,
  type OxonJob,
} from "../../lib/oxfordshire";
import type { Img, JobPhoto, PageContent, PageRecord, PhotoEdit, SiteJob, SiteSettings } from "../../lib/types";

export type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };

const ok = <T,>(data: T): Result<T> => ({ ok: true, data });
const fail = (error: string): Result<never> => ({ ok: false, error });

function refreshEps() {
  updateTag(EPS_TAG);
  revalidatePath("/", "layout");
}

/* =====================================================================
   Sign in / out
   ===================================================================== */

export async function loginAction(_prev: Result | null, form: FormData): Promise<Result> {
  const value = form.get("password");
  const result = await attemptLogin(typeof value === "string" ? value : "");
  if (result.ok) {
    revalidatePath("/admin");
    return ok(null);
  }
  return fail(result.error);
}

export async function logoutAction(): Promise<void> {
  await signOut();
  revalidatePath("/admin");
}

/* =====================================================================
   Photos (Emergency Plumbing Solutions)
   ===================================================================== */

const MAX_UPLOAD = 4 * 1024 * 1024;

function readEdit(value: FormDataEntryValue | null): PhotoEdit | undefined {
  try {
    const edit = JSON.parse(String(value ?? ""));
    const num = (n: unknown, min: number, max: number) => Math.min(max, Math.max(min, Number(n) || 0));
    if (!edit || typeof edit !== "object") return undefined;
    return {
      turns: Math.round(num(edit.turns, 0, 3)),
      straighten: num(edit.straighten, -15, 15),
      x: num(edit.x, 0, 1),
      y: num(edit.y, 0, 1),
      w: num(edit.w, 0.01, 1),
      h: num(edit.h, 0.01, 1),
    };
  } catch {
    return undefined;
  }
}

/** Step 1 of an upload: keep the full-size photo so it can be re-cropped later. */
export async function uploadOriginalAction(form: FormData): Promise<Result<string>> {
  await requireAdmin();
  if (!imageStorageReady()) return fail("Photo storage isn't connected yet. Connect a Blob store to this project in Vercel.");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Choose a photo first.");
  if (file.size > MAX_UPLOAD) return fail("That photo is too large. Try a different one.");
  try {
    return ok(await storeOriginal(Buffer.from(await file.arrayBuffer()), String(form.get("hint") ?? "photo").slice(0, 80)));
  } catch (error) {
    console.error("Original upload failed:", error);
    return fail("That photo couldn't be read. Try a different one (JPG, PNG or HEIC from a phone).");
  }
}

/** Step 2: the cropped, rotated photo that appears on the page. */
export async function uploadImageAction(form: FormData): Promise<Result<Img>> {
  await requireAdmin();
  if (!imageStorageReady()) return fail("Photo storage isn't connected yet. Connect a Blob store to this project in Vercel.");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Choose a photo first.");
  if (file.size > MAX_UPLOAD) return fail("That photo is too large. Try a different one.");
  const hint = String(form.get("hint") ?? "photo").slice(0, 80);
  const wide = form.get("wide") === "1";
  const original = String(form.get("original") ?? "");
  try {
    const stored = await processAndStore(Buffer.from(await file.arrayBuffer()), hint, wide ? 2200 : 1400);
    return ok({
      ...stored,
      alt: String(form.get("alt") ?? "").slice(0, 160),
      focus: "center",
      ...(original && isOwnImage(original) ? { original } : {}),
      edit: readEdit(form.get("edit")),
    });
  } catch (error) {
    console.error("Photo upload failed:", error);
    return fail("That photo couldn't be read. Try a different one (JPG, PNG or HEIC from a phone).");
  }
}

/* =====================================================================
   Free photos (Wikimedia Commons)
   ===================================================================== */

export async function searchFreePhotosAction(query: string): Promise<Result<FreePhoto[]>> {
  await requireAdmin();
  const words = String(query ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
  if (!words) return fail("Type what you're looking for, e.g. Rugby town centre.");
  try {
    return ok((await searchCommons(words)).slice(0, 24));
  } catch (error) {
    console.error("Free photo search failed:", error);
    return fail("The free photo library couldn't be reached just now. Try again in a minute.");
  }
}

/** Larger copy from Wikimedia's image server (max 2400px wide). */
function commonsDownloadUrl(photo: FreePhoto): string {
  if (photo.width > 2400 && /\/\d+px-/.test(photo.thumb)) return photo.thumb.replace(/\/\d+px-/, "/2400px-");
  return photo.url;
}

async function importPhoto(photo: FreePhoto, hint: string): Promise<Img> {
  const buffer = await downloadCommons(commonsDownloadUrl(photo));
  const stored = await processAndStore(buffer, hint, 2200);
  return {
    ...stored,
    original: stored.url,
    alt: photo.title.replace(/[_-]+/g, " ").slice(0, 160),
    focus: "center",
    credit: photo.credit,
  };
}

export async function importFreePhotoAction(photo: FreePhoto, hint: string): Promise<Result<Img>> {
  await requireAdmin();
  if (!imageStorageReady()) return fail("Photo storage isn't connected yet.");
  try {
    return ok(await importPhoto(photo, hint));
  } catch (error) {
    console.error("Free photo import failed:", error);
    return fail("That photo couldn't be downloaded. Try another one.");
  }
}

/**
 * For one page: copies a background photo that still loads from Wikimedia
 * into this site's own storage (faster, and safe if Wikimedia moves it),
 * or finds a free photo if the page has none.
 * Called once per page by the Photos screen, so each call stays short.
 */
export async function loadBackgroundAction(id: string): Promise<Result<string>> {
  await requireAdmin();
  if (!imageStorageReady()) return fail("Photo storage isn't connected yet.");
  const page = await readPage(id);
  if (!page) return fail("Page not found.");
  const current = page.draft.hero.image;
  try {
    if (current.url && isWikimediaUrl(current.url)) {
      const stored = await processAndStore(await downloadCommons(current.url), `${page.draft.name} background`, 2200);
      const image: Img = { ...current, ...stored, original: stored.url };
      const replace = (content: PageContent) =>
        content.hero.image.url === current.url ? { ...content, hero: { ...content.hero, image } } : content;
      await saveDraft(id, replace(page.draft));
      if (page.live) {
        await query("UPDATE pages SET live = $2 WHERE id = $1", [id, JSON.stringify(replace(page.live))]);
        refreshEps();
      }
      return ok("Moved to your storage");
    }
    if (current.url) return ok("Already has a photo");
    const search = page.draft.photoSearch || page.draft.name;
    let found = await searchCommons(search);
    if (!found.length) found = await searchCommons(page.draft.name);
    const best = found.find((photo) => photo.width >= 1600) ?? found[0];
    if (!best) return fail(`No free photo found for "${search}". Use Find a free photo on that page.`);
    const image = await importPhoto(best, `${page.draft.name} background`);
    const draft = { ...page.draft, hero: { ...page.draft.hero, image } };
    await saveDraft(id, draft);
    // Pages that are already live and have no photo get it straight away.
    if (page.live && !page.live.hero.image.url) {
      await query("UPDATE pages SET live = $2 WHERE id = $1", [id, JSON.stringify({ ...page.live, hero: { ...page.live.hero, image } })]);
      refreshEps();
    }
    return ok(best.title);
  } catch (error) {
    console.error("Background photo failed:", error);
    return fail("The free photo library couldn't be reached just now.");
  }
}

/* =====================================================================
   Pages
   ===================================================================== */

function othersFor(page: PageRecord, pages: PageRecord[]): OtherPage[] {
  return pages
    .filter((other) => other.id !== page.id && other.kind === page.kind)
    .map((other) => ({
      id: other.id,
      name: other.draft.name,
      text: localText(other.live ?? other.draft),
      places: other.draft.areas.places,
    }));
}

/** Text of other pages, for the editor's live similarity check. */
export async function otherPagesAction(id: string): Promise<Result<OtherPage[]>> {
  await requireAdmin();
  const pages = await listPages();
  const page = pages.find((item) => item.id === id);
  if (!page) return fail("That page no longer exists.");
  return ok(othersFor(page, pages));
}

/** Autosave: keeps the draft only. The live page changes on Publish. */
export async function saveDraftAction(id: string, content: PageContent): Promise<Result<string>> {
  await requireAdmin();
  const page = await readPage(id);
  if (!page) return fail("That page no longer exists. Go back to the page list.");
  await saveDraft(id, normaliseContent(page.kind, content));
  return ok(new Date().toISOString());
}

export async function publishPageAction(id: string, content: PageContent): Promise<Result<PageRecord>> {
  await requireAdmin();
  const pages = await listPages();
  const page = pages.find((item) => item.id === id);
  if (!page) return fail("That page no longer exists.");
  const clean = normaliseContent(page.kind, content);
  const { checks } = runChecks(page.kind, clean, othersFor(page, pages), page.path);
  if (!canPublish(checks)) {
    return fail(checks.filter((check) => check.level === "block").map((check) => check.text).join(" "));
  }
  if (page.kind === "town") {
    const county = pages.find((item) => item.kind === "county" && item.county === page.county);
    if (!county?.published) return fail(`Publish the ${county?.draft.name ?? "county"} page first.`);
  }
  // A renamed page keeps its old address working (301 redirect).
  if (page.livePath && page.livePath !== page.path) {
    await query(
      `INSERT INTO redirects (from_path, to_path) VALUES ($1, $2)
       ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path`,
      [page.livePath, page.path]
    );
  }
  await query("DELETE FROM redirects WHERE from_path = $1", [page.path]);
  await query(
    `UPDATE pages SET draft = $2, live = $2, live_path = path, published = true, needs_review = false,
       published_at = now(), updated_at = now() WHERE id = $1`,
    [id, JSON.stringify(clean)]
  );
  refreshEps();
  return ok((await readPage(id))!);
}

export async function unpublishPageAction(id: string): Promise<Result<PageRecord>> {
  await requireAdmin();
  const pages = await listPages();
  const page = pages.find((item) => item.id === id);
  if (!page) return fail("That page no longer exists.");
  if (page.kind === "home") return fail("The homepage can't be taken offline.");
  if (page.kind === "county" && pages.some((item) => item.kind === "town" && item.county === page.county && item.published)) {
    return fail("Take this county's town pages offline first.");
  }
  await query("UPDATE pages SET published = false, updated_at = now() WHERE id = $1", [id]);
  refreshEps();
  return ok((await readPage(id))!);
}

export async function discardDraftAction(id: string): Promise<Result<PageRecord>> {
  await requireAdmin();
  const page = await readPage(id);
  if (!page?.live) return fail("There's no published version to go back to.");
  await query("UPDATE pages SET draft = live, updated_at = now() WHERE id = $1", [id]);
  return ok((await readPage(id))!);
}

/** Change the last part of a page's web address. */
export async function changeSlugAction(id: string, raw: string): Promise<Result<PageRecord>> {
  await requireAdmin();
  const page = await readPage(id);
  if (!page) return fail("That page no longer exists.");
  if (page.kind === "home") return fail("The homepage address can't change.");
  const slug = slugFromName(raw);
  if (!slug) return fail("Use letters and numbers for the address.");
  if (slug === page.slug) return ok(page);

  if (page.kind === "county") {
    const newPath = `/${slug}`;
    if (await pathTaken(newPath, id)) return fail("Another page already uses that address.");
    if (["admin", "preview", "recent-work", "privacy", "uploads", "api"].includes(slug)) return fail("That address is reserved.");
    // Move the county and all of its towns; old addresses redirect once published.
    const towns = (await listPages()).filter((item) => item.kind === "town" && item.county === page.county);
    for (const town of towns) {
      const townPath = `${newPath}/${town.slug}`;
      if (await pathTaken(townPath, town.id)) return fail(`A page already uses ${townPath}.`);
    }
    await query("UPDATE pages SET slug = $2, path = $3, county = $2, updated_at = now() WHERE id = $1", [id, slug, newPath]);
    for (const town of towns) {
      await query("UPDATE pages SET county = $2, path = $3, updated_at = now() WHERE id = $1", [town.id, slug, `${newPath}/${town.slug}`]);
    }
    const jobs = await readJobs();
    await writeJobs(
      jobs.map((job) =>
        job.county === page.county
          ? { ...job, county: slug, townPath: job.townPath ? job.townPath.replace(`/${page.county}/`, `${newPath}/`) : "" }
          : job
      )
    );
    return ok((await readPage(id))!);
  }

  const newPath = `/${page.county}/${slug}`;
  if (await pathTaken(newPath, id)) return fail("Another page already uses that address.");
  await query("UPDATE pages SET slug = $2, path = $3, updated_at = now() WHERE id = $1", [id, slug, newPath]);
  const jobs = await readJobs();
  if (jobs.some((job) => job.townPath === page.path)) {
    await writeJobs(jobs.map((job) => (job.townPath === page.path ? { ...job, townPath: newPath } : job)));
  }
  return ok((await readPage(id))!);
}

/* =====================================================================
   Settings
   ===================================================================== */

export async function saveSettingsAction(settings: SiteSettings): Promise<Result<SiteSettings>> {
  await requireAdmin();
  const clean = mergeSettings(settings);
  clean.phones = clean.phones
    .map((phone) => ({ display: phone.display.trim().slice(0, 30), number: phone.number.replace(/[^\d+]/g, "").slice(0, 16) }))
    .filter((phone) => phone.number.length >= 10);
  if (!clean.phones.length) return fail("Add at least one phone number.");
  clean.whatsappNumber = clean.whatsappNumber.replace(/\D/g, "");
  clean.analytics.ga4Id = clean.analytics.ga4Id.trim().toUpperCase();
  if (clean.analytics.ga4Id && !/^G-[A-Z0-9]{4,}$/.test(clean.analytics.ga4Id)) {
    return fail("The Google Analytics ID should look like G-ABC123XYZ.");
  }
  await writeSettings(clean);
  refreshEps();
  return ok(clean);
}

/* =====================================================================
   Jobs: shared form handling
   ===================================================================== */

type JobFields = {
  id: string;
  area: string;
  jobType: string;
  headline: string;
  description: string;
  completed: string;
  emergency: boolean;
  published: boolean;
  keep: { url: string; alt: string }[];
  files: File[];
  newAlts: string[];
};

function readJobForm(form: FormData): JobFields | string {
  const text = (name: string, max: number) => {
    const value = form.get(name);
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
  };
  const raw = form.get("description");
  const description =
    typeof raw === "string"
      ? raw.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 700)
      : "";
  const parse = <T,>(name: string, fallback: T): T => {
    try {
      const value = JSON.parse(String(form.get(name) ?? ""));
      return Array.isArray(value) ? (value as T) : fallback;
    } catch {
      return fallback;
    }
  };
  const fields: JobFields = {
    id: text("id", 40),
    area: text("area", 60),
    jobType: text("jobType", 60),
    headline: text("headline", 110),
    description,
    completed: text("completed", 7),
    emergency: form.get("emergency") === "on",
    published: form.get("published") === "on",
    keep: parse("keep", []),
    files: form.getAll("photos").filter((file): file is File => file instanceof File && file.size > 0),
    newAlts: parse<string[]>("newAlts", []).map((alt) => String(alt ?? "")),
  };
  if (!fields.jobType) return "Choose a job type.";
  if (!fields.headline) return "Add a headline.";
  if (fields.description.length < 20) return "Add a short description of what you actually did (2–4 sentences).";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(fields.completed)) return "Choose the month the job was completed.";
  if (fields.keep.length + fields.files.length === 0) return "Add at least one photo taken on the job.";
  if (fields.keep.length + fields.files.length > 3) return "A job can have up to 3 photos.";
  if (fields.files.some((file) => file.size > MAX_UPLOAD)) return "One of the photos is too large. Try a different photo.";
  return fields;
}

const cleanAlt = (alt: unknown) => (typeof alt === "string" ? alt.replace(/\s+/g, " ").trim().slice(0, 160) : "");

function movePositions<T extends { id: string }>(
  list: T[],
  id: string,
  direction: "up" | "down" | "top",
  sameGroup: (a: T, b: T) => boolean
): T[] | null {
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const group = list.map((item, position) => (sameGroup(item, list[index]) ? position : -1)).filter((p) => p !== -1);
  const place = group.indexOf(index);
  const next = [...list];
  if (direction === "top") {
    if (place === 0) return next;
    const [item] = next.splice(index, 1);
    next.splice(group[0], 0, item);
    return next;
  }
  const target = group[place + (direction === "up" ? -1 : 1)];
  if (target === undefined) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/* =====================================================================
   Jobs: Emergency Plumbing Solutions
   ===================================================================== */

export async function saveSiteJobAction(form: FormData): Promise<Result> {
  await requireAdmin();
  if (!imageStorageReady()) return fail("Photo storage isn't connected yet.");
  const fields = readJobForm(form);
  if (typeof fields === "string") return fail(fields);

  const county = String(form.get("county") ?? "");
  const townPath = String(form.get("townPath") ?? "");
  const pages = await listPages();
  const countyPage = pages.find((page) => page.kind === "county" && page.county === county);
  if (!countyPage) return fail("Choose a county.");
  const townPage = townPath ? pages.find((page) => page.kind === "town" && page.path === townPath && page.county === county) : null;
  if (townPath && !townPage) return fail("Choose a town in that county.");

  try {
    const jobs = await readJobs();
    const existing = fields.id ? jobs.find((job) => job.id === fields.id) : undefined;
    if (fields.id && !existing) return fail("That job no longer exists. Go back and try again.");
    const placeName = townPage?.draft.name || countyPage.draft.name;
    const fallbackAlt = `${fields.jobType} job in ${[fields.area, placeName].filter(Boolean).join(", ")}`;

    const kept: JobPhoto[] = [];
    for (const item of fields.keep) {
      const photo = existing?.photos.find((p) => p.url === item?.url);
      if (photo) kept.push({ ...photo, alt: cleanAlt(item.alt) || fallbackAlt });
    }
    const added: JobPhoto[] = [];
    try {
      for (const [index, file] of fields.files.entries()) {
        const stored = await processAndStore(Buffer.from(await file.arrayBuffer()), `${fields.jobType} ${fields.area} ${placeName}`, 1200);
        added.push({ ...stored, alt: cleanAlt(fields.newAlts[index]) || fallbackAlt });
      }
    } catch (error) {
      console.error("Job photo failed:", error);
      await removeImages(added.flatMap((photo) => [photo.url, photo.urlSmall]));
      return fail("One of the photos couldn't be read. Try a different photo.");
    }

    const now = new Date().toISOString();
    const job: SiteJob = {
      id: existing?.id ?? randomBytes(8).toString("hex"),
      county,
      townPath,
      area: fields.area,
      jobType: fields.jobType,
      headline: fields.headline,
      description: fields.description,
      completed: fields.completed,
      emergency: fields.emergency,
      published: fields.published,
      photos: [...kept, ...added],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const keepsPlace = existing && existing.townPath === job.townPath && existing.county === job.county;
    await writeJobs(keepsPlace ? jobs.map((item) => (item.id === job.id ? job : item)) : [job, ...jobs.filter((item) => item.id !== job.id)]);
    if (existing) {
      const keptUrls = new Set(kept.map((photo) => photo.url));
      await removeImages(existing.photos.filter((photo) => !keptUrls.has(photo.url)).flatMap((photo) => [photo.url, photo.urlSmall]));
    }
    refreshEps();
    return ok(null);
  } catch (error) {
    console.error("Saving job failed:", error);
    return fail("Something went wrong saving the job. Nothing was changed, please try again.");
  }
}

export async function siteJobQuickAction(id: string, change: "publish" | "unpublish" | "up" | "down" | "top" | "delete"): Promise<Result> {
  await requireAdmin();
  try {
    const jobs = await readJobs();
    const job = jobs.find((item) => item.id === id);
    if (!job) return change === "delete" ? ok(null) : fail("That job no longer exists.");
    if (change === "delete") {
      await writeJobs(jobs.filter((item) => item.id !== id));
      await removeImages(job.photos.flatMap((photo) => [photo.url, photo.urlSmall]));
    } else if (change === "publish" || change === "unpublish") {
      await writeJobs(jobs.map((item) => (item.id === id ? { ...item, published: change === "publish", updatedAt: new Date().toISOString() } : item)));
    } else {
      const next = movePositions(jobs, id, change, (a, b) => a.townPath === b.townPath && a.county === b.county);
      if (next) await writeJobs(next);
    }
    refreshEps();
    return ok(null);
  } catch (error) {
    console.error("Job update failed:", error);
    return fail("Something went wrong. Please try again.");
  }
}

/* =====================================================================
   Jobs: Oxfordshire Plumbing Solutions (its own storage, its own format)
   ===================================================================== */

export async function saveOxonJobAction(form: FormData): Promise<Result> {
  await requireAdmin();
  if (!oxonWritable()) return fail("The Oxfordshire site isn't connected yet. Add OXON_BLOB_READ_WRITE_TOKEN in Vercel.");
  const fields = readJobForm(form);
  if (typeof fields === "string") return fail(fields);
  const town = form.get("town");
  if (!isOxonTown(town)) return fail("Choose a location page.");

  try {
    const jobs = await readOxonJobs();
    const existing = fields.id ? jobs.find((job) => job.id === fields.id) : undefined;
    if (fields.id && !existing) return fail("That job no longer exists. Go back and try again.");
    const fallbackAlt = `${fields.jobType} job in ${[fields.area, oxonTownName(town)].filter(Boolean).join(", ")}`;

    const kept: JobPhoto[] = [];
    for (const item of fields.keep) {
      const photo = existing?.photos.find((p) => p.url === item?.url);
      if (photo) kept.push({ ...photo, alt: cleanAlt(item.alt) || fallbackAlt });
    }
    const added: JobPhoto[] = [];
    try {
      for (const [index, file] of fields.files.entries()) {
        added.push(
          await saveOxonPhoto(
            Buffer.from(await file.arrayBuffer()),
            [fields.jobType, fields.area, oxonTownName(town)].filter(Boolean).join(" "),
            cleanAlt(fields.newAlts[index]) || fallbackAlt
          )
        );
      }
    } catch (error) {
      console.error("Oxfordshire photo failed:", error);
      await deleteOxonPhotos(added);
      return fail("One of the photos couldn't be read. Try a different photo.");
    }

    const now = new Date().toISOString();
    const job: OxonJob = {
      id: existing?.id ?? randomBytes(8).toString("hex"),
      town,
      area: fields.area,
      jobType: fields.jobType,
      headline: fields.headline,
      description: fields.description,
      completed: fields.completed,
      emergency: fields.emergency,
      published: fields.published,
      featured: false,
      photos: [...kept, ...added],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const keepsPlace = existing && existing.town === job.town;
    await writeOxonJobs(
      keepsPlace ? jobs.map((item) => (item.id === job.id ? job : item)) : [job, ...jobs.filter((item) => item.id !== job.id)]
    );
    if (existing) {
      const keptUrls = new Set(kept.map((photo) => photo.url));
      await deleteOxonPhotos(existing.photos.filter((photo) => !keptUrls.has(photo.url)));
    }
    revalidatePath("/admin/oxfordshire");
    return ok(null);
  } catch (error) {
    console.error("Saving Oxfordshire job failed:", error);
    return fail("Something went wrong saving the job. Nothing was changed, please try again.");
  }
}

export async function oxonJobQuickAction(id: string, change: "publish" | "unpublish" | "up" | "down" | "top" | "delete"): Promise<Result> {
  await requireAdmin();
  if (!oxonWritable()) return fail("The Oxfordshire site isn't connected yet.");
  try {
    const jobs = await readOxonJobs();
    const job = jobs.find((item) => item.id === id);
    if (!job) return change === "delete" ? ok(null) : fail("That job no longer exists.");
    if (change === "delete") {
      await writeOxonJobs(jobs.filter((item) => item.id !== id));
      await deleteOxonPhotos(job.photos ?? []);
    } else if (change === "publish" || change === "unpublish") {
      await writeOxonJobs(jobs.map((item) => (item.id === id ? { ...item, published: change === "publish", updatedAt: new Date().toISOString() } : item)));
    } else {
      const next = movePositions(jobs, id, change, (a, b) => a.town === b.town);
      if (next) await writeOxonJobs(next);
    }
    revalidatePath("/admin/oxfordshire");
    return ok(null);
  } catch (error) {
    console.error("Oxfordshire job update failed:", error);
    return fail("Something went wrong. Please try again.");
  }
}

/* =====================================================================
   Enquiries
   ===================================================================== */

export async function enquiryAction(id: number, change: "read" | "unread" | "delete"): Promise<Result> {
  await requireAdmin();
  if (change === "delete") await query("DELETE FROM enquiries WHERE id = $1", [id]);
  else await query("UPDATE enquiries SET read = $2 WHERE id = $1", [id, change === "read"]);
  revalidatePath("/admin/eps/enquiries");
  return ok(null);
}

export async function settingsSnapshotAction(): Promise<Result<SiteSettings>> {
  await requireAdmin();
  return ok(await readSettings());
}
