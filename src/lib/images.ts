import "server-only";

import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";

/*
 * Photos for the Emergency Plumbing Solutions site
 * ------------------------------------------------
 * - Live: this project's own Vercel Blob store (BLOB_READ_WRITE_TOKEN or
 *   BLOB_STORE_ID, added when the store is connected in Vercel).
 * - Local: files in .data/uploads, served by /uploads/[file].
 *
 * Every photo is turned into two WebP files (large and small), rotated
 * the right way up, and stripped of all metadata including GPS location.
 */

const USE_BLOB = Boolean(
  process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN
);
export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
const LOCAL_URL = "/uploads/";

export function imageStorageReady(): boolean {
  return USE_BLOB || !process.env.VERCEL;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

async function store(name: string, data: Buffer): Promise<string> {
  if (USE_BLOB) {
    const blob = await put(`eps/${name}`, data, {
      access: "public",
      addRandomSuffix: false,
      contentType: "image/webp",
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  }
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, name), data);
  return `${LOCAL_URL}${name}`;
}

export type ProcessedImage = {
  url: string;
  urlSmall: string;
  width: number;
  height: number;
};

/** Makes the two WebP sizes and stores them. */
export async function processAndStore(
  input: Buffer,
  nameHint: string,
  maxWidth = 1600
): Promise<ProcessedImage> {
  const base = `${slugify(nameHint) || "photo"}-${randomBytes(4).toString("hex")}`;
  const source = sharp(input, { failOn: "none" }).rotate();

  const large = await source
    .clone()
    .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer({ resolveWithObject: true });

  const small = await source
    .clone()
    .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 72 })
    .toBuffer();

  const [url, urlSmall] = await Promise.all([
    store(`${base}.webp`, large.data),
    store(`${base}-640.webp`, small),
  ]);

  return { url, urlSmall, width: large.info.width, height: large.info.height };
}

/** Keeps the full-size photo (max 2400px) so it can be re-cropped later. */
export async function storeOriginal(input: Buffer, nameHint: string): Promise<string> {
  const base = `${slugify(nameHint) || "photo"}-original-${randomBytes(4).toString("hex")}`;
  const data = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer();
  return store(`${base}.webp`, data);
}

/** True for addresses of photos this site stored itself. */
export function isOwnImage(url: string): boolean {
  if (url.startsWith(LOCAL_URL)) return /^\/uploads\/[a-z0-9-]+\.webp$/.test(url);
  try {
    const host = new URL(url).hostname;
    return host.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/** Removes stored files. Never throws: a leftover file is harmless. */
export async function removeImages(urls: string[]): Promise<void> {
  const list = urls.filter(Boolean);
  if (!list.length) return;
  try {
    if (USE_BLOB) {
      const remote = list.filter((url) => url.startsWith("https://"));
      if (remote.length) await del(remote);
      return;
    }
    await Promise.all(
      list
        .filter((url) => url.startsWith(LOCAL_URL))
        .map((url) =>
          fs.unlink(path.join(LOCAL_UPLOAD_DIR, path.basename(url))).catch(() => undefined)
        )
    );
  } catch (error) {
    console.error("Unable to remove old images:", error);
  }
}
