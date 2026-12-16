import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import RenderPage, { placeLookup } from "../../../components/site/RenderPage";
import { fullNav, getLiveJobs, getLivePage, getLivePages, getRedirect, getSettings } from "../../../lib/content";
import { pageMetadata } from "../../../lib/page-meta";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ county: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { county } = await params;
  const [page, settings] = await Promise.all([getLivePage(`/${county}`), getSettings()]);
  return page ? pageMetadata(page.path, page.content, settings.brandName) : {};
}

export default async function CountyPage({ params }: Props) {
  const { county } = await params;
  const path = `/${decodeURIComponent(county)}`;
  // Capitals in the address go to the lowercase page (one URL per page).
  if (path !== path.toLowerCase()) permanentRedirect(path.toLowerCase());

  const [pages, settings, jobs] = await Promise.all([getLivePages(), getSettings(), getLiveJobs()]);
  const page = pages.find((item) => item.path === path && item.kind === "county");
  if (!page) {
    const target = await getRedirect(path);
    if (target) permanentRedirect(target);
    notFound();
  }
  return <RenderPage page={page} settings={settings} nav={fullNav(pages, settings)} jobs={jobs} places={placeLookup(pages)} />;
}
