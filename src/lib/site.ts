import type { CSSProperties } from "react";
import type { Img, SiteJob } from "./types";

/** Picks the page's own photo, else the site-wide one. */
export function pick(image: Img | undefined, fallback?: Img): Img | null {
  if (image?.url) return image;
  if (fallback?.url) return fallback;
  return null;
}

const FOCUS: Record<string, string> = { top: "15%", center: "50%", bottom: "85%" };

/** Light stripes shown where a photo hasn't been added yet. */
const PLACEHOLDER =
  "repeating-linear-gradient(135deg, rgba(255,255,255,.07) 0 14px, rgba(255,255,255,0) 14px 28px)";

/** CSS variables for a background photo slot (e.g. --hero-img). */
export function bgVars(name: string, image: Img | null, small = false): CSSProperties {
  const url = image ? (small && image.urlSmall ? image.urlSmall : image.url) : "";
  return {
    [`--${name}-img`]: url ? `url("${url}")` : PLACEHOLDER,
    [`--${name}-pos`]: FOCUS[image?.focus ?? "center"],
  } as CSSProperties;
}

export function telHref(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, "")}`;
}

export function whatsappHref(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTH_NAMES = MONTHS;

export function formatCompleted(completed: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(completed);
  if (!match) return completed;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : completed;
}

/** Newest first; jobs from the same month keep their admin order. */
export function sortForRecentWork(jobs: SiteJob[]): SiteJob[] {
  return jobs
    .map((job, index) => ({ job, index }))
    .sort((a, b) => b.job.completed.localeCompare(a.job.completed) || a.index - b.index)
    .map(({ job }) => job);
}

export const JOB_TYPES = [
  "Emergency call-out",
  "Burst pipe",
  "Leak repair",
  "Toilet repair",
  "Tap repair",
  "Shower repair",
  "Hot water cylinder",
  "Heating & radiators",
  "Bathroom installation",
  "General plumbing",
] as const;
