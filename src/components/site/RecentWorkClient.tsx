"use client";

import { useState } from "react";
import type { SiteJob } from "../../lib/types";
import { JobCard } from "./RecentJobs";
import styles from "./recent-work.module.css";

/* County filter for /recent-work. Every job stays in the HTML; the filter only hides cards. */
export default function RecentWorkClient({
  jobs,
  places,
  counties,
}: {
  jobs: SiteJob[];
  places: Record<string, string>;
  counties: { slug: string; name: string }[];
}) {
  const [county, setCounty] = useState("all");
  const options = counties
    .map((item) => ({ ...item, count: jobs.filter((job) => job.county === item.slug).length }))
    .filter((item) => item.count > 0);
  const shown = jobs.filter((job) => county === "all" || job.county === county).length;

  return (
    <>
      {options.length > 1 && (
        <div className={styles.filter} role="group" aria-label="Show jobs in">
          <button type="button" aria-pressed={county === "all"} onClick={() => setCounty("all")}>
            All areas <span>{jobs.length}</span>
          </button>
          {options.map((item) => (
            <button key={item.slug} type="button" aria-pressed={county === item.slug} onClick={() => setCounty(item.slug)}>
              {item.name} <span>{item.count}</span>
            </button>
          ))}
        </div>
      )}
      <p className={styles.count} aria-live="polite">
        Showing {shown} {shown === 1 ? "job" : "jobs"}
        {county === "all" ? "" : ` in ${counties.find((item) => item.slug === county)?.name}`}
      </p>
      <ul className={styles.grid}>
        {jobs.map((job) => (
          <li key={job.id} style={county === "all" || job.county === county ? undefined : { display: "none" }}>
            <JobCard job={job} places={places} showTownLink />
          </li>
        ))}
      </ul>
    </>
  );
}
