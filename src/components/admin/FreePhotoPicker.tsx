"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Search, X } from "lucide-react";
import { importFreePhotoAction, searchFreePhotosAction } from "../../app/admin/actions";
import type { FreePhoto } from "../../lib/free-photos";
import type { Img } from "../../lib/types";

/*
 * Search Wikimedia Commons for free-to-use photos (licences that allow use
 * on a business website). The author and licence are saved with the photo
 * and shown on the page.
 */
export default function FreePhotoPicker({
  initialQuery,
  nameHint,
  onClose,
  onPick,
}: {
  initialQuery: string;
  nameHint: string;
  onClose: () => void;
  onPick: (image: Img) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<FreePhoto[] | null>(null);
  const [state, setState] = useState<"idle" | "searching" | "importing">("idle");
  const [error, setError] = useState("");

  async function search(words: string) {
    setState("searching");
    setError("");
    const result = await searchFreePhotosAction(words);
    setState("idle");
    if (result.ok) setResults(result.data);
    else setError(result.error);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- search once when the picker opens
    void search(initialQuery);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pick(photo: FreePhoto) {
    setState("importing");
    setError("");
    const result = await importFreePhotoAction(photo, nameHint);
    if (result.ok) onPick(result.data);
    else {
      setError(result.error);
      setState("idle");
    }
  }

  return createPortal(
    <div className="adm a-sheet-back" onMouseDown={(e) => e.target === e.currentTarget && state !== "importing" && onClose()}>
      <div className="a-sheet a-picker" role="dialog" aria-label="Find a free photo">
        <div className="a-sheet-grab" aria-hidden="true" />
        <div className="a-form-head">
          <h2>Find a free photo</h2>
          <button type="button" className="a-icon-btn" onClick={onClose} aria-label="Close" disabled={state === "importing"}>
            <X size={20} />
          </button>
        </div>
        <form
          className="a-chip-add"
          onSubmit={(e) => {
            e.preventDefault();
            void search(query);
          }}
        >
          <input className="a-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Rugby town centre" />
          <button type="submit" className="a-btn" disabled={state !== "idle" || !query.trim()}>
            <Search size={16} aria-hidden="true" /> Search
          </button>
        </form>
        <p className="a-hint">
          Photos from Wikimedia Commons that are free to use on your website. The photographer is credited on the page.
        </p>
        {error && (
          <p className="a-error" role="alert">
            {error}
          </p>
        )}
        <div className="a-picker-grid" aria-busy={state !== "idle"}>
          {state === "searching" && (
            <p className="a-picker-wait">
              <Loader2 className="a-spin" size={20} aria-hidden="true" /> Searching…
            </p>
          )}
          {state !== "searching" && results?.length === 0 && <p className="a-picker-wait">No suitable photos found. Try different words.</p>}
          {state !== "searching" &&
            results?.map((photo) => (
              <button key={photo.url} type="button" className="a-picker-item" onClick={() => pick(photo)} disabled={state === "importing"}>
                <img src={photo.thumb} alt="" loading="lazy" />
                <span>
                  <b>{photo.title}</b>
                  <small>
                    {photo.credit.author} · {photo.credit.licence}
                  </small>
                </span>
              </button>
            ))}
        </div>
        {state === "importing" && (
          <div className="a-picker-busy">
            <Loader2 className="a-spin" size={26} aria-hidden="true" /> Adding photo…
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
