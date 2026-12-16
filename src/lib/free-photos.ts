import "server-only";

import type { PhotoCredit } from "./types";

/*
 * Free photos from Wikimedia Commons.
 * Only photos whose licence allows use on a business website are offered
 * (public domain, CC0, CC BY and CC BY-SA). Each one keeps its author and
 * licence, which are shown on the page as the licence requires.
 *
 * These requests run on the server (Vercel), not in the visitor's browser.
 */

const API = "https://commons.wikimedia.org/w/api.php";
// Wikimedia asks every tool to identify itself.
const HEADERS = {
  "User-Agent": "EmergencyPlumbingSolutionsAdmin/1.0 (https://emergencyplumbingsolutions.uk; website admin photo search)",
  "Api-User-Agent": "EmergencyPlumbingSolutionsAdmin/1.0",
};

export type FreePhoto = {
  title: string;
  thumb: string;
  url: string;
  width: number;
  height: number;
  credit: PhotoCredit;
};

const ALLOWED_LICENCE = /^(cc0|public domain|pd|cc[ -]by([ -]sa)?[ -]?\d(\.\d)?|cc[ -]by([ -]sa)?)/i;
const UNWANTED_TITLE = /\b(map|logo|coat of arms|crest|plan|diagram|chart|flag|sign|interior|organ|grave|memorial plaque|portrait)\b/i;

function stripHtml(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim()
    : "";
}

type ApiPage = {
  title?: string;
  index?: number;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    width?: number;
    height?: number;
    mime?: string;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: unknown }>;
  }[];
};

/** Turns the Commons API answer into a list of usable landscape photos. */
export function parseCommons(json: unknown, minWidth = 1200): FreePhoto[] {
  const pages = Object.values(((json as { query?: { pages?: Record<string, ApiPage> } })?.query?.pages ?? {}) as Record<string, ApiPage>);
  return pages
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .flatMap((page) => {
      const info = page.imageinfo?.[0];
      if (!info?.url || !info.thumburl || !info.width || !info.height) return [];
      if (!/image\/(jpeg|png|webp)/.test(info.mime ?? "")) return [];
      if (info.width < minWidth || info.width < info.height * 1.15) return [];
      const title = (page.title ?? "").replace(/^File:/, "").replace(/\.[a-z]+$/i, "");
      if (UNWANTED_TITLE.test(title)) return [];
      const meta = info.extmetadata ?? {};
      const licence = stripHtml(meta.LicenseShortName?.value);
      if (!ALLOWED_LICENCE.test(licence)) return [];
      if (/\bnc\b|\bnd\b/i.test(licence)) return [];
      return [
        {
          title,
          thumb: info.thumburl,
          url: info.url,
          width: info.width,
          height: info.height,
          credit: {
            author: stripHtml(meta.Artist?.value).slice(0, 80) || "Wikimedia Commons contributor",
            licence,
            licenceUrl: stripHtml(meta.LicenseUrl?.value),
            source: info.descriptionurl ?? "https://commons.wikimedia.org",
          },
        },
      ];
    });
}

export async function searchCommons(query: string): Promise<FreePhoto[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: "40",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "640",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl",
  });
  const response = await fetch(`${API}?${params}`, { headers: HEADERS, cache: "no-store" });
  if (!response.ok) throw new Error(`Commons search failed: ${response.status}`);
  return parseCommons(await response.json());
}

/** Downloads a Commons photo (only from Wikimedia's own image server). */
export async function downloadCommons(url: string): Promise<Buffer> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !["upload.wikimedia.org", "thumb.wikimedia.org"].includes(parsed.hostname)) {
    throw new Error("Not a Wikimedia Commons photo.");
  }
  const response = await fetch(parsed, { headers: HEADERS, cache: "no-store" });
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  const size = Number(response.headers.get("content-length") || 0);
  if (size > 40 * 1024 * 1024) throw new Error("Photo too large.");
  return Buffer.from(await response.arrayBuffer());
}
