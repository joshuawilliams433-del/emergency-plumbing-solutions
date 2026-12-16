import EpsTabs from "../../../../components/admin/EpsTabs";
import JobsManager from "../../../../components/admin/JobsManager";
import SignOut from "../../../../components/admin/SignOut";
import { TopBar } from "../../../../components/admin/ui";
import { listEnquiries, listPages, readJobs } from "../../../../lib/content";
import { SITE_URL } from "../../../../lib/defaults";
import { imageStorageReady } from "../../../../lib/images";
import { guard } from "../../guard";

export default async function EpsJobs() {
  await guard();
  const [pages, jobs, enquiries] = await Promise.all([listPages(), readJobs(), listEnquiries()]);
  const locations = pages
    .filter((page) => page.kind === "county")
    .map((county) => ({
      value: county.county,
      label: county.draft.name,
      towns: pages
        .filter((page) => page.kind === "town" && page.county === county.county)
        .map((town) => ({ value: town.path, label: town.draft.name + (town.published ? "" : " (not published yet)") })),
    }));
  return (
    <>
      <TopBar title="Recent Work" site="Emergency Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap has-tabs">
        <EpsTabs current="jobs" unread={enquiries.filter((e) => !e.read).length} />
        <JobsManager
          site="eps"
          siteUrl={SITE_URL}
          locations={locations}
          disabledReason={imageStorageReady() ? undefined : "Photo storage isn't connected yet. Connect a Blob store to this project in Vercel."}
          jobs={jobs.map((job) => ({ ...job, a: job.county, b: job.townPath }))}
        />
      </main>
    </>
  );
}
