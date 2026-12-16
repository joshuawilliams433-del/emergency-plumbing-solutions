import { notFound } from "next/navigation";
import PageEditor from "../../../../../components/admin/PageEditor";
import { localText } from "../../../../../lib/checks";
import { listPages, readSettings } from "../../../../../lib/content";
import { SITE_URL } from "../../../../../lib/defaults";
import { guard } from "../../../guard";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await guard();
  const { id } = await params;
  const [pages, settings] = await Promise.all([listPages(), readSettings()]);
  const page = pages.find((item) => item.id === id);
  if (!page) notFound();
  const others = pages
    .filter((other) => other.id !== id && other.kind === page.kind)
    .map((other) => ({ id: other.id, name: other.draft.name, text: localText(other.live ?? other.draft), places: other.draft.areas.places }));
  const countyName = pages.find((item) => item.kind === "county" && item.county === page.county)?.draft.name ?? "";
  return <PageEditor key={page.id} initial={page} others={others} settings={settings} siteUrl={SITE_URL} countyName={countyName} />;
}
