import { ArrowUpRight, FileText, Inbox, Wrench } from "lucide-react";
import LoginForm from "../../components/admin/LoginForm";
import SignOut from "../../components/admin/SignOut";
import { TopBar } from "../../components/admin/ui";
import { adminConfigured, isAdmin } from "../../lib/auth";
import { listEnquiries, listPages, readJobs, readSettings } from "../../lib/content";
import { SITE_URL } from "../../lib/defaults";
import { OXON_SITE_URL, oxonConnected, readOxonJobs } from "../../lib/oxfordshire";
import { NotConfigured } from "./guard";

/* Start screen: choose which website to work on. Each site is separate. */
export default async function AdminHome() {
  if (!adminConfigured()) {
    return (
      <main className="a-center">
        <NotConfigured />
      </main>
    );
  }
  if (!(await isAdmin())) {
    return (
      <main className="a-center">
        <LoginForm />
      </main>
    );
  }

  const [pages, jobs, enquiries, settings, oxon] = await Promise.all([
    listPages().catch(() => []),
    readJobs().catch(() => []),
    listEnquiries().catch(() => []),
    readSettings().catch(() => null),
    readOxonJobs().catch(() => null),
  ]);
  const cover = pages.find((page) => page.kind === "home")?.draft.hero.image.url;
  const unread = enquiries.filter((item) => !item.read).length;
  const review = pages.filter((page) => page.needsReview).length;

  return (
    <>
      <TopBar title="Your websites" right={<SignOut />} />
      <main className="a-wrap">
        <h1 className="a-large">Your websites</h1>
        <p className="a-sub">Choose a website to work on. Each one is completely separate.</p>
        <div className="a-sites">
          <a href="/admin/eps" className="a-site">
            <div className="a-site-cover eps" style={cover ? { backgroundImage: `url("${cover}")` } : undefined}>
              <span className="a-site-badge">Warwickshire · Northamptonshire</span>
              {!cover && <strong className="a-site-word">EPS</strong>}
            </div>
            <div className="a-site-body">
              <h2>{settings?.brandName ?? "Emergency Plumbing Solutions"}</h2>
              <p className="a-site-url">{SITE_URL.replace(/^https?:\/\//, "")}</p>
              <div className="a-site-stats">
                <span>
                  <FileText size={14} aria-hidden="true" /> {pages.filter((p) => p.published).length} pages live
                </span>
                <span>
                  <Wrench size={14} aria-hidden="true" /> {jobs.length} jobs
                </span>
                <span className={unread ? "hot" : ""}>
                  <Inbox size={14} aria-hidden="true" /> {unread} new {unread === 1 ? "enquiry" : "enquiries"}
                </span>
              </div>
              {review > 0 && <span className="a-pill review">{review} pages need checking</span>}
            </div>
          </a>

          <a href="/admin/oxfordshire" className="a-site">
            <div className="a-site-cover oxon">
              <span className="a-site-badge">Oxfordshire</span>
              <strong className="a-site-word">OPS</strong>
            </div>
            <div className="a-site-body">
              <h2>Oxfordshire Plumbing Solutions</h2>
              <p className="a-site-url">{OXON_SITE_URL.replace(/^https?:\/\//, "")}</p>
              <div className="a-site-stats">
                <span>
                  <Wrench size={14} aria-hidden="true" /> {oxon ? `${oxon.length} jobs` : "Jobs unavailable"}
                </span>
                <span>Recent Work only</span>
              </div>
              {!oxonConnected() && <span className="a-pill offline">Not connected yet (test copy)</span>}
            </div>
          </a>
        </div>
        <p className="a-foot-note">
          <ArrowUpRight size={14} aria-hidden="true" /> Each website keeps its own pages, jobs, Google settings and
          enquiries.
        </p>
      </main>
    </>
  );
}
