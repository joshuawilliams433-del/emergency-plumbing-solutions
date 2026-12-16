import type { NavCounty, PageContent, PageKind, PublicPage, SiteJob, SiteSettings } from "../../lib/types";
import HomeTemplate from "./HomeTemplate";
import Schema from "./Schema";
import TownTemplate from "./TownTemplate";

export type RenderInput = {
  kind: PageKind;
  path: string;
  county: string;
  content: PageContent;
};

/** Jobs shown on a page: its own town, the whole county, or everything (homepage). */
export function jobsForPage(page: RenderInput, jobs: SiteJob[]): SiteJob[] {
  if (page.kind === "town") return jobs.filter((job) => job.townPath === page.path);
  if (page.kind === "county") return jobs.filter((job) => job.county === page.county);
  return jobs;
}

/** Path → place name, for job locations and links. */
export function placeLookup(pages: Pick<PublicPage, "path" | "content">[]): Record<string, string> {
  return Object.fromEntries(pages.map((page) => [page.path, page.content.name]));
}

export default function RenderPage({
  page,
  settings,
  nav,
  jobs,
  places,
  preview = false,
}: {
  page: RenderInput;
  settings: SiteSettings;
  nav: NavCounty[];
  jobs: SiteJob[];
  places: Record<string, string>;
  preview?: boolean;
}) {
  const shown = jobsForPage(page, jobs);
  const countyName = nav.find((county) => county.path === `/${page.county}`)?.name ?? "";
  return (
    <>
      {!preview && <Schema page={page} settings={settings} countyName={countyName} />}
      {page.kind === "town" ? (
        <TownTemplate
          path={page.path}
          countySlug={page.county}
          content={page.content}
          settings={settings}
          nav={nav}
          jobs={shown}
          places={places}
          preview={preview}
        />
      ) : (
        <HomeTemplate
          kind={page.kind}
          path={page.path}
          countySlug={page.county}
          content={page.content}
          settings={settings}
          nav={nav}
          jobs={shown}
          places={places}
          preview={preview}
        />
      )}
    </>
  );
}
