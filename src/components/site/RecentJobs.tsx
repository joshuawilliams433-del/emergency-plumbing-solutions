import { ArrowRight, Check, Clock3, MapPin, Phone } from "lucide-react";
import { formatCompleted } from "../../lib/site";
import type { SiteJob } from "../../lib/types";
import JobPhotoGallery from "./JobPhotoGallery";
import styles from "./RecentJobs.module.css";

/*
 * "Recent Plumbing Jobs" section (server-rendered, so every job's text is
 * in the HTML for search engines). Three cards, then a fold-out list.
 * Jobs are added and ordered in the admin panel.
 */

const FEATURED_COUNT = 3;

export type PlaceLookup = Record<string, string>;

/** "Area, Town" for a job. */
export function jobLocation(job: SiteJob, places: PlaceLookup): string {
  const town = places[job.townPath] || places[`/${job.county}`] || "";
  return [job.area, town].filter(Boolean).join(", ");
}

export default function RecentJobs({
  jobs,
  heading,
  place,
  places,
}: {
  jobs: SiteJob[];
  heading: string;
  place: string;
  places: PlaceLookup;
}) {
  if (!jobs.length) return null;
  const cards = jobs.slice(0, FEATURED_COUNT);
  const earlier = jobs.slice(FEATURED_COUNT);

  return (
    <section id="recent-jobs" className={styles.section} aria-labelledby="recent-jobs-title">
      <div className={styles.inner}>
        <h2 id="recent-jobs-title" className={styles.title}>
          {heading}
        </h2>
        <p className={styles.intro}>Real plumbing work completed by our local team.</p>

        <div className={styles.grid} data-count={cards.length}>
          {cards.map((job) => (
            <JobCard key={job.id} job={job} places={places} />
          ))}
        </div>

        {earlier.length > 0 && (
          <details className={styles.earlier}>
            <summary>
              <span>View more completed jobs</span>
              <b>{earlier.length}</b>
            </summary>
            <ul>
              {earlier.map((job) => (
                <li key={job.id}>
                  {job.photos[0] && (
                    <img
                      src={job.photos[0].urlSmall}
                      alt={job.photos[0].alt}
                      width={job.photos[0].width}
                      height={job.photos[0].height}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div>
                    <p className={styles.tag}>{job.jobType}</p>
                    <h3>{job.headline}</h3>
                    <p className={styles.meta}>
                      {jobLocation(job, places)}
                      {" · "}
                      <time dateTime={job.completed}>{formatCompleted(job.completed)}</time>
                    </p>
                    <p className={styles.description}>{job.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div className={styles.band}>
          <Clock3 className={styles.bandIcon} size={34} aria-hidden="true" />
          <p>
            <strong>24/7 Emergency Plumber</strong>
            <span>Local plumber covering {place} and nearby areas</span>
          </p>
          <a href="#call" data-call className={styles.bandCall}>
            <Phone size={19} aria-hidden="true" />
            CALL NOW
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function JobCard({
  job,
  places,
  showTownLink = false,
}: {
  job: SiteJob;
  places: PlaceLookup;
  showTownLink?: boolean;
}) {
  const linkPath = job.townPath || `/${job.county}`;
  const town = places[linkPath] || "";
  return (
    <article className={styles.card}>
      <div className={styles.photoWrap}>
        <JobPhotoGallery photos={job.photos} label={job.headline} />
        {job.emergency && (
          <span className={styles.emergency}>
            <Clock3 size={13} aria-hidden="true" />
            Emergency
          </span>
        )}
      </div>
      <div className={styles.body}>
        <p className={styles.tag}>{job.jobType}</p>
        <h3>{job.headline}</h3>
        <p className={styles.location}>
          <MapPin size={15} aria-hidden="true" />
          {jobLocation(job, places)}
        </p>
        <p className={styles.description}>{job.description}</p>
        {showTownLink && town && (
          <a href={linkPath} className={styles.townLink}>
            Plumber in {town}
            <ArrowRight size={14} aria-hidden="true" />
          </a>
        )}
        <p className={styles.completed}>
          <span aria-hidden="true">
            <Check size={12} strokeWidth={3.5} />
          </span>
          <b>
            Job completed – <time dateTime={job.completed}>{formatCompleted(job.completed)}</time>
          </b>
        </p>
      </div>
      <a href="#call" data-call className={styles.cardCta}>
        <span>Need a plumber{town ? ` in ${town}` : ""}?</span>
        <strong>
          <Phone size={15} aria-hidden="true" />
          Call our 24/7 team
          <ArrowRight size={15} aria-hidden="true" />
        </strong>
      </a>
    </article>
  );
}
