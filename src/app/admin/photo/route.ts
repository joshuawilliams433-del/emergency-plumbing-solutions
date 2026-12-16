import { promises as fs } from "node:fs";
import path from "node:path";
import { isAdmin } from "../../../lib/auth";
import { LOCAL_UPLOAD_DIR, isOwnImage } from "../../../lib/images";
import { OXON_LOCAL_PHOTO_DIR } from "../../../lib/oxfordshire";
import { isWikimediaUrl } from "../../../lib/seed-photos";

/*
 * Lets the photo editor open a stored photo from this site's own storage
 * (so the browser can crop it). Admin only, and only this site's photos.
 */
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not signed in", { status: 401 });
  const url = new URL(request.url).searchParams.get("u") ?? "";
  const localOxon = /^\/oxon-photos\/[a-z0-9-]+\.webp$/.test(url);
  if (!isOwnImage(url) && !localOxon && !isWikimediaUrl(url)) return new Response("Not allowed", { status: 400 });

  if (url.startsWith("/uploads/") || localOxon) {
    try {
      const dir = localOxon ? OXON_LOCAL_PHOTO_DIR : LOCAL_UPLOAD_DIR;
      const data = await fs.readFile(path.join(dir, path.basename(url)));
      return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=600" } });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }

  const upstream = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": "EmergencyPlumbingSolutionsAdmin/1.0 (website admin photo editor)" },
  });
  if (!upstream.ok || !upstream.body) return new Response("Not found", { status: 404 });
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/webp",
      "Cache-Control": "private, max-age=600",
    },
  });
}
