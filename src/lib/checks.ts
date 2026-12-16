import type { PageContent, PageKind } from "./types";

/*
 * Publishing checks
 * -----------------
 * Google treats near-identical location pages as "doorway pages". These
 * checks run in the editor as you type and again on the server when you
 * press Publish:
 *   - "block" items must be fixed before the page can go live;
 *   - "warn" items are advice.
 * The similarity check compares this page's local wording with every
 * other town page (after removing the place names), using overlapping
 * five-word phrases.
 */

export type Check = { level: "block" | "warn" | "ok"; text: string; field?: string };

export const SIMILARITY_BLOCK = 0.45;
export const SIMILARITY_WARN = 0.25;

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** The wording that should be different on every page. */
export function localText(content: PageContent): string {
  return [
    content.hero.intro,
    content.services.intro,
    content.about.intro,
    content.areas.intro,
    content.areas.featureText,
    ...content.guide.intro,
    ...content.guide.problems.flatMap((problem) => [problem.title, problem.text]),
    ...content.faqs.map((faq) => `${faq.question} ${faq.answer}`),
  ].join(" ");
}

function shingles(text: string, names: string[]): Set<string> {
  let clean = text.toLowerCase();
  for (const name of names) {
    if (name) clean = clean.split(name.toLowerCase()).join(" place ");
  }
  const list = clean.replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
  const set = new Set<string>();
  for (let i = 0; i + 5 <= list.length; i += 1) set.add(list.slice(i, i + 5).join(" "));
  return set;
}

/**
 * How much of page A's wording also appears on page B (place names ignored).
 * 0 = none of it, 1 = all of it. Pages with very little text are skipped.
 */
export function similarity(a: string, aNames: string[], b: string, bNames: string[]): number {
  const left = shingles(a, [...aNames, ...bNames]);
  const right = shingles(b, [...aNames, ...bNames]);
  if (left.size < 30 || right.size < 30) return 0;
  let shared = 0;
  for (const item of left) if (right.has(item)) shared += 1;
  return shared / left.size;
}

export type OtherPage = { id: string; name: string; text: string; places: string[] };

export function runChecks(
  kind: PageKind,
  content: PageContent,
  others: OtherPage[],
  path: string
): { checks: Check[]; mostSimilar: { name: string; score: number } | null } {
  const checks: Check[] = [];
  const add = (level: Check["level"], text: string, field?: string) => checks.push({ level, text, field });

  // Basics
  if (!content.name.trim()) add("block", "Add the place name.", "name");
  if (!content.seo.title.trim()) add("block", "Add a Google title.", "seo.title");
  else if (content.seo.title.length > 65) add("warn", `Google title is ${content.seo.title.length} characters, so Google may cut the end off (it shows about 60).`, "seo.title");
  if (!content.seo.description.trim()) add("block", "Add a Google description.", "seo.description");
  else if (content.seo.description.length < 70) add("warn", "Google description is short. Aim for 120–160 characters.", "seo.description");
  else if (content.seo.description.length > 165) add("warn", `Google description is ${content.seo.description.length} characters. Google cuts off around 160.`, "seo.description");
  if (!content.hero.headingHighlight.trim() && !content.hero.headingStart.trim()) add("block", "Add the main heading.", "hero.headingStart");
  if (words(content.hero.intro) < 12) add("block", "Write a short opening paragraph (at least 12 words).", "hero.intro");

  if (kind !== "home") {
    const guideWords = words(content.guide.intro.join(" "));
    if (guideWords < 60) add("block", `Local guide needs at least 60 words about this area (now ${guideWords}).`, "guide.intro");
    const problems = content.guide.problems.filter((problem) => words(problem.text) >= 10 && problem.title.trim());
    if (problems.length < 3) add("block", `Add at least 3 local plumbing problems with a sentence each (now ${problems.length}).`, "guide.problems");
    if (kind === "town") {
      const places = content.areas.places.filter(Boolean);
      if (places.length < 3) add("block", "List at least 3 nearby areas or villages.", "areas.places");
      const faqs = content.faqs.filter((faq) => faq.question.trim() && words(faq.answer) >= 8);
      if (faqs.length < 3) add("warn", "Add at least one FAQ written specifically for this town.", "faqs");
    }
  }

  if (!content.hero.image.url) add("warn", "No hero background photo yet: a placeholder will show.", "hero.image");
  if (content.hero.image.url && !content.hero.image.alt.trim()) add("warn", "Describe the hero photo (alt text) for Google and screen readers.", "hero.image");

  // Similarity with other pages (once this page has some local wording).
  let mostSimilar: { name: string; score: number } | null = null;
  const mine = localText(content);
  const hasLocalWording = words(content.guide.intro.join(" ")) >= 40;
  for (const other of hasLocalWording ? others : []) {
    const score = similarity(mine, [content.name, ...content.areas.places], other.text, [other.name, ...other.places]);
    if (!mostSimilar || score > mostSimilar.score) mostSimilar = { name: other.name, score };
  }
  if (mostSimilar && mostSimilar.score >= SIMILARITY_BLOCK) {
    add("block", `${Math.round(mostSimilar.score * 100)}% of the wording matches ${mostSimilar.name}. Rewrite it in your own words for this area.`);
  } else if (mostSimilar && mostSimilar.score >= SIMILARITY_WARN) {
    add("warn", `${Math.round(mostSimilar.score * 100)}% of the wording matches ${mostSimilar.name}. More local detail would help.`);
  }

  if (!/^\/([a-z0-9]+(-[a-z0-9]+)*)?(\/[a-z0-9]+(-[a-z0-9]+)*)?$/.test(path)) add("block", "The web address can only use lowercase letters, numbers and dashes.", "slug");

  if (!checks.some((check) => check.level !== "ok")) add("ok", "Ready to publish.");
  return { checks, mostSimilar };
}

export function canPublish(checks: Check[]): boolean {
  return !checks.some((check) => check.level === "block");
}

export function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
