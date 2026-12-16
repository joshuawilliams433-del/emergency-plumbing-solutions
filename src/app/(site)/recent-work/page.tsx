import type { Metadata } from "next";
import { Clock3, Phone } from "lucide-react";
import Footer from "../../../components/site/Footer";
import HomeHeader from "../../../components/site/HomeHeader";
import { placeLookup } from "../../../components/site/RenderPage";
import RecentWorkClient from "../../../components/site/RecentWorkClient";
import styles from "../../../components/site/recent-work.module.css";
import { fullNav, getLiveJobs, getLivePages, getSettings } from "../../../lib/content";
import { isNoIndexEnv } from "../../../lib/page-meta";
import { sortForRecentWork, telHref } from "../../../lib/site";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = `Recent Plumbing Work | ${settings.brandName}`;
  const description = `Real plumbing jobs recently completed by ${settings.brandName} across Warwickshire and Northamptonshire, with photos from each job.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/recent-work" },
    openGraph: { title, description, url: "/recent-work", type: "website" },
    ...(isNoIndexEnv() ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function RecentWorkPage() {
  const [pages, settings, jobs] = await Promise.all([getLivePages(), getSettings(), getLiveJobs()]);
  const nav = fullNav(pages, settings);
  const places = placeLookup(pages);
  const sorted = sortForRecentWork(jobs);
  const [one, two] = settings.phones;

  return (
    <div className={styles.page}>
      <HomeHeader settings={settings} nav={nav} current="other" />
      <main>
        <section className={styles.hero}>
          <div className={styles.inner}>
            <h1>Recent Plumbing Work</h1>
            <p className={styles.heroText}>
              A record of plumbing jobs our team has recently completed, from emergency call-outs to everyday
              repairs. Every job here is real, photographed on the day and described in our own words.
            </p>
            {one && (
              <div className={styles.heroActions}>
                <a href={telHref(one.number)} className={styles.callButton}>
                  <Phone size={19} aria-hidden="true" />
                  Call {one.display}
                </a>
                {two && (
                  <a href={telHref(two.number)} className={styles.secondNumber}>
                    or {two.display}
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        <section className={styles.jobs} aria-label="Recently completed jobs">
          <div className={styles.inner}>
            {sorted.length ? (
              <RecentWorkClient jobs={sorted} places={places} counties={nav.filter((c) => !c.external).map((c) => ({ slug: c.path.slice(1), name: c.name }))} />
            ) : (
              <div className={styles.empty}>
                <h2>Our latest jobs are on their way</h2>
                <p>
                  We&apos;re adding photos and write-ups of the jobs we complete. Check back soon, or call us if you
                  need a plumber now.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className={styles.towns} aria-labelledby="towns-title">
          <div className={styles.inner}>
            <h2 id="towns-title">Find a Local Plumber</h2>
            <p>Choose your area for local information and the jobs we&apos;ve done near you.</p>
            <ul>
              {nav.flatMap((county) => [{ name: county.name, path: county.path }, ...county.towns]).map((item) => (
                <li key={item.path}>
                  <a href={item.path}>Plumber in {item.name}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.callBand}>
          <div className={styles.inner}>
            <Clock3 size={36} aria-hidden="true" className={styles.bandIcon} />
            <div className={styles.bandText}>
              <h2>Need a Plumber Today?</h2>
              <p>Available 24/7 for emergency call-outs.</p>
            </div>
            <div className={styles.bandNumbers}>
              <a href="#call" data-call className={styles.bandCall}>
                <Phone size={18} aria-hidden="true" />
                CALL NOW
              </a>
              <span>
                {settings.phones.map((phone) => (
                  <a key={phone.number} href={telHref(phone.number)}>
                    {phone.display}
                  </a>
                ))}
              </span>
            </div>
          </div>
        </section>
      </main>
      <Footer settings={settings} nav={nav} />
    </div>
  );
}
