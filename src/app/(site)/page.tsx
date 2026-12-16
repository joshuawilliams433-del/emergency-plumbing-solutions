import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RenderPage, { placeLookup } from "../../components/site/RenderPage";
import { fullNav, getLiveJobs, getLivePage, getLivePages, getSettings } from "../../lib/content";
import { pageMetadata } from "../../lib/page-meta";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getLivePage("/"), getSettings()]);
  return page ? pageMetadata("/", page.content, settings.brandName) : {};
}

export default async function HomePage() {
  const [pages, settings, jobs] = await Promise.all([getLivePages(), getSettings(), getLiveJobs()]);
  const page = pages.find((item) => item.path === "/");
  if (!page) notFound();
  return <RenderPage page={page} settings={settings} nav={fullNav(pages, settings)} jobs={jobs} places={placeLookup(pages)} />;
}
