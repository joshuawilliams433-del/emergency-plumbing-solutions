import "server-only";

import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";
import sharp from "sharp";
import { slugify } from "./images";
import type { JobPhoto } from "./types";

/*
 * Oxfordshire Plumbing Solutions: Recent Work jobs
 * ------------------------------------------------
 * The Oxfordshire website is NOT changed in any way. This file reads and
 * writes that site's jobs exactly where and how its own code expects them:
 *
 *   - jobs list:  data/jobs-<random>.json in the Oxfordshire Blob store
 *   - photos:     job-photos/<name>.webp and <name>-640.webp
 *
 * Access comes from OXON_BLOB_READ_WRITE_TOKEN (the read/write token of the
 * Oxfordshire Blob store). Without it, a local copy in .data/oxfordshire is
 * used so development never touches the live jobs.
 *
 * The Oxfordshire site refreshes its own cached pages, so a change made here
 * shows on that site within about an hour (its pages are not changed to
 * allow an instant refresh).
 */

export const OXON_TOWNS = [
  { slug: "oxford", name: "Oxford", path: "/oxford" },
  { slug: "bicester", name: "Bicester", path: "/bicester" },
  { slug: "banbury", name: "Banbury (homepage)", path: "/" },
  { slug: "witney", name: "Witney", path: "/witney" },
  { slug: "abingdon", name: "Abingdon", path: "/abingdon" },
  { slug: "chipping-norton", name: "Chipping Norton", path: "/chipping-norton" },
] as const;

export type OxonTown = (typeof OXON_TOWNS)[number]["slug"];

/** Exactly the shape the Oxfordshire site reads. Do not add or rename fields. */
export type OxonJob = {
  id: string;
  town: OxonTown;
  area: string;
  jobType: string;
  headline: string;
  description: string;
  completed: string;
  emergency: boolean;
  published: boolean;
  featured: boolean;
  photos: JobPhoto[];
  createdAt: string;
  updatedAt: string;
};

export const OXON_SITE_URL = "https://oxfordshireplumbingsolutions.co.uk";

const TOKEN = process.env.OXON_BLOB_READ_WRITE_TOKEN || undefined;
const STORE_ID = process.env.OXON_BLOB_STORE_ID || undefined;
/** Credentials for the Oxfordshire store (a token, or a store id via Vercel OIDC). */
const AUTH = TOKEN ? { token: TOKEN } : STORE_ID ? { storeId: STORE_ID } : null;
const LOCAL_DIR = path.join(process.cwd(), ".data", "oxfordshire");
const LOCAL_FILE = path.join(LOCAL_DIR, "jobs.json");
const LOCAL_PHOTO_URL = "/oxon-photos/";
export const OXON_LOCAL_PHOTO_DIR = path.join(LOCAL_DIR, "photos");
const JOBS_PREFIX = "data/jobs-";

export function oxonConnected(): boolean {
  return Boolean(AUTH);
}

export function oxonWritable(): boolean {
  return Boolean(AUTH) || !process.env.VERCEL;
}

export function isOxonTown(value: unknown): value is OxonTown {
  return OXON_TOWNS.some((town) => town.slug === value);
}

export function oxonTownName(slug: OxonTown): string {
  return OXON_TOWNS.find((town) => town.slug === slug)?.name.replace(" (homepage)", "") ?? "Oxfordshire";
}

async function findJobsPath(): Promise<string | null> {
  const { blobs } = await list({ prefix: JOBS_PREFIX, limit: 50, ...AUTH });
  const files = blobs
    .filter((blob) => blob.pathname.endsWith(".json"))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  return files[0]?.pathname ?? null;
}

/**
 * Every Oxfordshire job, including any this panel does not understand,
 * so that nothing is ever lost when the list is saved back.
 * Throws if the list cannot be read, so it is never mistaken for empty.
 */
export async function readOxonJobs(): Promise<OxonJob[]> {
  if (AUTH) {
    const pathname = await findJobsPath();
    if (!pathname) return [];
    const result = await get(pathname, { access: "public", useCache: false, ...AUTH });
    if (!result || result.statusCode !== 200) {
      throw new Error("The Oxfordshire jobs file could not be read.");
    }
    const parsed = JSON.parse(await new Response(result.stream).text());
    return Array.isArray(parsed) ? parsed : [];
  }
  try {
    const parsed = JSON.parse(await fs.readFile(LOCAL_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function writeOxonJobs(jobs: OxonJob[]): Promise<void> {
  const body = JSON.stringify(jobs, null, 2);
  if (AUTH) {
    const pathname =
      (await findJobsPath()) ?? `${JOBS_PREFIX}${randomBytes(20).toString("hex")}.json`;
    await put(pathname, body, {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
      ...AUTH,
    });
    return;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  const temp = `${LOCAL_FILE}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(temp, body, "utf8");
  await fs.rename(temp, LOCAL_FILE);
}

async function storeFile(name: string, data: Buffer): Promise<string> {
  if (AUTH) {
    const blob = await put(`job-photos/${name}`, data, {
      access: "public",
      addRandomSuffix: false,
      contentType: "image/webp",
      cacheControlMaxAge: 60 * 60 * 24 * 365,
      ...AUTH,
    });
    return blob.url;
  }
  await fs.mkdir(OXON_LOCAL_PHOTO_DIR, { recursive: true });
  await fs.writeFile(path.join(OXON_LOCAL_PHOTO_DIR, name), data);
  return `${LOCAL_PHOTO_URL}${name}`;
}

/** Same sizes, quality and naming as the Oxfordshire site's own admin. */
export async function saveOxonPhoto(input: Buffer, nameHint: string, alt: string): Promise<JobPhoto> {
  const base = `${slugify(nameHint) || "plumbing-job"}-${randomBytes(4).toString("hex")}`;
  const source = sharp(input, { failOn: "none" }).rotate();
  const large = await source
    .clone()
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer({ resolveWithObject: true });
  const small = await source
    .clone()
    .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 74 })
    .toBuffer();
  const [url, urlSmall] = await Promise.all([
    storeFile(`${base}.webp`, large.data),
    storeFile(`${base}-640.webp`, small),
  ]);
  return { url, urlSmall, width: large.info.width, height: large.info.height, alt };
}

export async function deleteOxonPhotos(photos: JobPhoto[]): Promise<void> {
  const urls = photos.flatMap((photo) => [photo.url, photo.urlSmall]).filter(Boolean);
  if (!urls.length) return;
  try {
    if (AUTH) {
      const remote = urls.filter((url) => url.startsWith("https://"));
      if (remote.length) await del(remote, { ...AUTH });
      return;
    }
    await Promise.all(
      urls
        .filter((url) => url.startsWith(LOCAL_PHOTO_URL))
        .map((url) =>
          fs.unlink(path.join(OXON_LOCAL_PHOTO_DIR, path.basename(url))).catch(() => undefined)
        )
    );
  } catch (error) {
    console.error("Unable to remove old Oxfordshire photos:", error);
  }
}
