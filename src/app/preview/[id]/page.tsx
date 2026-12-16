import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CallModal from "../../../components/site/CallModal";
import PreviewBridge from "../../../components/site/PreviewBridge";
import RenderPage, { placeLookup } from "../../../components/site/RenderPage";
import { isAdmin } from "../../../lib/auth";
import { fullNav, listPages, readJobs, readPage, readSettings } from "../../../lib/content";

/*
 * Draft preview for the admin panel. Shows unpublished changes exactly as
 * they'll look, with labels on every photo slot. Never cached or indexed.
 */

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const [page, pages, settings, jobs] = await Promise.all([readPage(id), listPages(), readSettings(), readJobs()]);
  if (!page) notFound();

  // Menus show published pages plus the one being previewed.
  const visible = pages
    .filter((item) => item.published || item.id === id)
    .map((item) => ({
      id: item.id,
      kind: item.kind,
      county: item.county,
      path: item.id === id ? item.path : item.livePath ?? item.path,
      content: item.id === id ? item.draft : item.live ?? item.draft,
    }));

  return (
    <>
      <RenderPage
        page={{ kind: page.kind, path: page.path, county: page.county, content: page.draft }}
        settings={settings}
        nav={fullNav(visible, settings)}
        jobs={jobs.filter((job) => job.published)}
        places={placeLookup(visible)}
        preview
      />
      <CallModal brandName={settings.brandName} phones={settings.phones} tagline={settings.tagline} />
      <PreviewBridge />
    </>
  );
}
