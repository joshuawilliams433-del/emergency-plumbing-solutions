import type { MetadataRoute } from "next";
import { getLiveJobs, getLivePages } from "../lib/content";
import { SITE_URL } from "../lib/defaults";

export const revalidate = 300;

/** Every published page, rebuilt automatically whenever a page is published. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, jobs] = await Promise.all([getLivePages(), getLiveJobs()]);
  const entries: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${SITE_URL}${page.path === "/" ? "" : page.path}`,
    changeFrequency: "weekly",
    priority: page.kind === "home" ? 1 : page.kind === "county" ? 0.9 : 0.8,
  }));
  if (jobs.length) {
    entries.push({ url: `${SITE_URL}/recent-work`, changeFrequency: "weekly", priority: 0.5 });
  }
  return entries;
}
