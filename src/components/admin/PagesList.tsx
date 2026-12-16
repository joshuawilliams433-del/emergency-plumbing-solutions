"use client";

import { ChevronRight, Home, ImageOff, MapPin } from "lucide-react";
import { useToast } from "./ui";

export type PageSummary = {
  id: string;
  kind: "home" | "county" | "town";
  county: string;
  name: string;
  path: string;
  published: boolean;
  changed: boolean;
  needsReview: boolean;
  hasHero: boolean;
};

/* Every page on the site, grouped by county, with its status. */
export default function PagesList({ pages }: { pages: PageSummary[] }) {
  const toast = useToast();

  const home = pages.find((page) => page.kind === "home");
  const counties = pages.filter((page) => page.kind === "county");
  const review = pages.filter((page) => page.needsReview).length;


  return (
    <div className="a-pages">
      {review > 0 && (
        <p className="a-banner">
          <b>{review} pages need checking.</b> They were written as a starting point. Open each one, read it
          through, add photos and press Publish to confirm.
        </p>
      )}

      {home && (
        <div className="a-group-list">
          <Row page={home} icon={<Home size={18} />} />
        </div>
      )}

      {counties.map((county) => {
        const towns = pages.filter((page) => page.kind === "town" && page.county === county.county);
        return (
          <section key={county.id} className="a-county">
            <div className="a-county-head">
              <h2>{county.name}</h2>
              <span>
                {towns.filter((t) => t.published).length} of {towns.length} towns live
              </span>
            </div>
            <div className="a-group-list">
              <Row page={county} icon={<MapPin size={18} />} label="County page" />
              {towns.map((town) => (
                <Row key={town.id} page={town} />
              ))}

            </div>
          </section>
        );
      })}

      {toast.node}
    </div>
  );
}

function Row({ page, icon, label }: { page: PageSummary; icon?: React.ReactNode; label?: string }) {
  return (
    <a href={`/admin/eps/page/${page.id}`} className="a-row">
      <span className={`a-row-icon${page.hasHero ? " photo" : ""}`}>{icon ?? <MapPin size={18} />}</span>
      <span className="a-row-main">
        <b>{label ?? page.name}</b>
        <small>{page.path}</small>
      </span>
      <span className="a-row-tags">
        {page.needsReview && <span className="a-pill review">Check</span>}
        {!page.hasHero && (
          <span className="a-pill offline" title="No background photo yet">
            <ImageOff size={12} aria-hidden="true" />
          </span>
        )}
        {!page.published ? (
          <span className="a-pill offline">Draft</span>
        ) : page.changed ? (
          <span className="a-pill changes">Changes</span>
        ) : (
          <span className="a-pill live">Live</span>
        )}
      </span>
      <ChevronRight className="a-row-chev" size={18} aria-hidden="true" />
    </a>
  );
}
