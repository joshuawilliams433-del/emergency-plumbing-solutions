import EpsTabs from "../../../components/admin/EpsTabs";
import PagesList from "../../../components/admin/PagesList";
import SignOut from "../../../components/admin/SignOut";
import { TopBar } from "../../../components/admin/ui";
import { listEnquiries, listPages } from "../../../lib/content";
import { guard } from "../guard";

export default async function EpsPages() {
  await guard();
  const [pages, enquiries] = await Promise.all([listPages(), listEnquiries()]);
  const summaries = pages.map((page) => ({
    id: page.id,
    kind: page.kind,
    county: page.county,
    name: page.draft.name,
    path: page.path,
    published: page.published,
    changed: !!page.live && (JSON.stringify(page.live) !== JSON.stringify(page.draft) || page.livePath !== page.path),
    needsReview: page.needsReview,
    hasHero: !!page.draft.hero.image.url,
  }));
  return (
    <>
      <TopBar title="Pages" site="Emergency Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap has-tabs">
        <EpsTabs current="pages" unread={enquiries.filter((e) => !e.read).length} />
        <PagesList pages={summaries} />
      </main>
    </>
  );
}
