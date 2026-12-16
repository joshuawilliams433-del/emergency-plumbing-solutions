import JobsManager from "../../../components/admin/JobsManager";
import SignOut from "../../../components/admin/SignOut";
import { TopBar } from "../../../components/admin/ui";
import { OXON_SITE_URL, OXON_TOWNS, isOxonTown, oxonConnected, oxonWritable, readOxonJobs } from "../../../lib/oxfordshire";
import { guard } from "../guard";

/*
 * Oxfordshire Plumbing Solutions: Recent Work only.
 * The Oxfordshire website itself is never changed from here.
 */
export default async function OxonAdmin() {
  await guard();
  let jobs = null;
  let loadError = false;
  try {
    jobs = await readOxonJobs();
  } catch (error) {
    console.error("Oxfordshire jobs unavailable:", error);
    loadError = true;
  }
  const known = (jobs ?? []).filter((job) => isOxonTown(job.town) && Array.isArray(job.photos));
  return (
    <>
      <TopBar title="Recent Work" site="Oxfordshire Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap">
        <div className="a-banner soft">
          {oxonConnected() ? (
            <>
              Jobs saved here appear on <b>oxfordshireplumbingsolutions.co.uk</b> within about an hour (that site
              refreshes itself; nothing on it has been changed).
            </>
          ) : (
            <>
              <b>Test mode.</b> This isn&apos;t connected to the live Oxfordshire website yet, so jobs saved here
              go to a test copy. See the setup guide to connect it.
            </>
          )}
        </div>
        <JobsManager
          site="oxon"
          siteUrl={OXON_SITE_URL}
          locations={OXON_TOWNS.map((town) => ({ value: town.slug, label: town.name }))}
          disabledReason={
            loadError
              ? "The Oxfordshire jobs couldn't be loaded just now. Refresh the page before changing anything."
              : oxonWritable()
                ? undefined
                : "The Oxfordshire site isn't connected yet."
          }
          jobs={known.map((job) => ({ ...job, a: job.town, b: "" }))}
        />
      </main>
    </>
  );
}
