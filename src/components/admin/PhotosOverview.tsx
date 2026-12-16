"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, ImagePlus, Loader2, Wand2 } from "lucide-react";
import { loadBackgroundAction } from "../../app/admin/actions";
import { Segmented } from "./ui";

export type Slot = { field: string; label: string; url: string; fallback?: boolean };
export type PagePhotos = { id: string; name: string; group: string; href: string; slots: Slot[]; hasHero: boolean; heroExternal?: boolean };

/*
 * Every photo on the website in one place. Tap any photo to go straight
 * to it in the page editor.
 */
export default function PhotosOverview({ pages, ready }: { pages: PagePhotos[]; ready: boolean }) {
  const [filter, setFilter] = useState<"all" | "missing">("missing");
  const [progress, setProgress] = useState<{ name: string; state: "wait" | "ok" | "bad"; text?: string }[] | null>(null);
  const router = useRouter();

  const withoutHero = pages.filter((page) => !page.hasHero && page.group !== "Used on every page");
  const external = pages.filter((page) => page.heroExternal);
  const todo = [...external, ...withoutHero];
  const total = pages.reduce((sum, page) => sum + page.slots.length, 0);
  const filled = pages.reduce((sum, page) => sum + page.slots.filter((slot) => slot.url).length, 0);

  async function loadBackgrounds() {
    const list = todo.map((page) => ({ name: page.name, state: "wait" as const }));
    setProgress(list);
    for (const [index, page] of todo.entries()) {
      const result = await loadBackgroundAction(page.id);
      setProgress((old) =>
        old!.map((item, i) => (i === index ? { ...item, state: result.ok ? "ok" : "bad", text: result.ok ? result.data : result.error } : item))
      );
    }
    router.refresh();
  }

  const groups = [...new Set(pages.map((page) => page.group))];

  return (
    <div className="a-photos">
      <section className="a-card a-photo-summary">
        <div>
          <h2>
            {filled} of {total} photos added
          </h2>
          <p className="a-hint">
            Empty spaces show a plain striped placeholder on the website. Tap any space below to add or edit that photo.
          </p>
        </div>
        {todo.length > 0 && (
          <div className="a-loader">
            {external.length > 0 && (
              <p>
                <b>{external.length} background photos</b> are free photos that still load from Wikimedia Commons.
                Move them into your own storage so they load faster and can&apos;t disappear. The photographer credit stays
                on the page.
              </p>
            )}
            {withoutHero.length > 0 && (
              <p>
                <b>{withoutHero.length} pages</b> have no background photo. We can add a free-to-use photo of each town
                from Wikimedia Commons, credited to the photographer.
              </p>
            )}
            <button type="button" className="a-btn primary" onClick={loadBackgrounds} disabled={!ready || !!progress}>
              <Wand2 size={17} aria-hidden="true" /> {external.length ? "Move background photos to my storage" : "Load free background photos"}
            </button>
            {!ready && <p className="a-hint">Connect photo storage in Vercel first.</p>}
          </div>
        )}
        {progress && (
          <ul className="a-progress">
            {progress.map((item) => (
              <li key={item.name} className={item.state}>
                {item.state === "wait" ? (
                  <Loader2 className="a-spin" size={16} aria-hidden="true" />
                ) : item.state === "ok" ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <CircleAlert size={16} aria-hidden="true" />
                )}
                <b>{item.name}</b>
                {item.text && <small>{item.text}</small>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <Segmented
        label="Show"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "missing", label: "Still needed" },
          { value: "all", label: "All photos" },
        ]}
      />

      {groups.map((group) => {
        const list = pages
          .filter((page) => page.group === group)
          .map((page) => ({ ...page, slots: filter === "all" ? page.slots : page.slots.filter((slot) => !slot.url) }))
          .filter((page) => page.slots.length);
        if (!list.length) return null;
        return (
          <section key={group} className="a-photo-group">
            <h2 className="a-group-title">{group}</h2>
            {list.map((page) => (
              <div key={page.id} className="a-photo-page">
                <h3>{page.name}</h3>
                <div className="a-slot-grid">
                  {page.slots.map((slot) => (
                    <a key={slot.field} href={`${page.href}#f-${encodeURIComponent(slot.field)}`} className={`a-slot${slot.url ? " has" : ""}`}>
                      <span className="a-slot-img" style={slot.url ? { backgroundImage: `url("${slot.url}")` } : undefined}>
                        {!slot.url && <ImagePlus size={20} aria-hidden="true" />}
                      </span>
                      <span className="a-slot-label">
                        {slot.label}
                        {!slot.url && slot.fallback && <small>Uses site-wide photo</small>}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
