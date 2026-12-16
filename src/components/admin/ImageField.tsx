"use client";

import { useRef, useState } from "react";
import { Camera, Crop, ImagePlus, Loader2, Search, Trash2 } from "lucide-react";
import { uploadImageAction, uploadOriginalAction } from "../../app/admin/actions";
import type { Img, PhotoEdit } from "../../lib/types";
import FreePhotoPicker from "./FreePhotoPicker";
import PhotoEditor, { type Ratio } from "./PhotoEditor";
import { Segmented, shrinkPhoto } from "./ui";

/*
 * One photo slot on a page: add, crop/rotate, replace, describe, remove,
 * or pick a free photo. Used for every image on the site.
 */

export const RATIOS = {
  wide: [
    { label: "Banner", value: 21 / 9 },
    { label: "16:9", value: 16 / 9 },
    { label: "Free", value: 0 },
  ],
  card: [
    { label: "Card", value: 7 / 4 },
    { label: "4:3", value: 4 / 3 },
    { label: "Free", value: 0 },
  ],
  photo: [
    { label: "4:3", value: 4 / 3 },
    { label: "Square", value: 1 },
    { label: "Free", value: 0 },
  ],
  job: [
    { label: "Free", value: 0 },
    { label: "4:3", value: 4 / 3 },
    { label: "Square", value: 1 },
  ],
  logo: [
    { label: "Free", value: 0 },
    { label: "Square", value: 1 },
  ],
} satisfies Record<string, Ratio[]>;

/** Address the editor can open (this site's photos go through the admin proxy). */
export function editableSrc(url: string): string {
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  return `/admin/photo?u=${encodeURIComponent(url)}`;
}

export default function ImageField({
  label,
  hint,
  value,
  onChange,
  nameHint,
  wide = false,
  shape = wide ? "wide" : "card",
  fallbackNote,
  freeSearch,
  id,
}: {
  label: string;
  hint?: string;
  value: Img;
  onChange: (value: Img) => void;
  nameHint: string;
  /** Large background photos are kept at a higher resolution. */
  wide?: boolean;
  shape?: keyof typeof RATIOS;
  /** Shown when empty and a site-wide photo will be used instead. */
  fallbackNote?: string;
  /** Offer "Find a free photo", starting with these search words. */
  freeSearch?: string;
  id?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ src: string; file?: Blob; initial?: PhotoEdit } | null>(null);
  const [picking, setPicking] = useState(false);

  async function choose(files: FileList | null) {
    const file = files?.[0];
    if (input.current) input.current.value = "";
    if (!file) return;
    setError("");
    setBusy("Preparing…");
    try {
      const blob = await shrinkPhoto(file, 2400);
      setEditing({ src: URL.createObjectURL(blob), file: blob });
    } catch {
      setError("That photo couldn't be opened. Try a different one.");
    } finally {
      setBusy("");
    }
  }

  async function saveEdited(result: Blob, edit: PhotoEdit) {
    const job = editing;
    setEditing(null);
    setBusy("Uploading…");
    setError("");
    try {
      let original = value.original || value.url;
      if (job?.file) {
        const form = new FormData();
        form.append("file", job.file, "original.jpg");
        form.append("hint", nameHint);
        const stored = await uploadOriginalAction(form);
        if (!stored.ok) throw new Error(stored.error);
        original = stored.data;
      }
      const form = new FormData();
      form.append("file", result, "photo.jpg");
      form.append("hint", nameHint);
      form.append("wide", wide ? "1" : "0");
      form.append("alt", value.alt);
      form.append("original", original);
      form.append("edit", JSON.stringify(edit));
      const saved = await uploadImageAction(form);
      if (!saved.ok) throw new Error(saved.error);
      onChange({
        ...saved.data,
        alt: value.alt,
        // A re-crop of a free photo keeps its credit.
        ...(job?.file ? {} : value.credit ? { credit: value.credit } : {}),
      });
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "The photo couldn't be uploaded. Check your connection and try again.");
    } finally {
      setBusy("");
      if (job?.src.startsWith("blob:")) URL.revokeObjectURL(job.src);
    }
  }

  const has = Boolean(value.url);
  const position = value.focus === "top" ? "15%" : value.focus === "bottom" ? "85%" : "50%";

  return (
    <div className="a-img" id={id}>
      <div className="a-img-head">
        <span className="a-label">{label}</span>
        {has && (
          <button type="button" className="a-link-danger" onClick={() => onChange({ url: "", alt: value.alt })}>
            <Trash2 size={14} aria-hidden="true" /> Remove
          </button>
        )}
      </div>

      <button
        type="button"
        className={`a-img-drop${has ? " has" : ""}${wide ? " wide" : ""}`}
        onClick={() => input.current?.click()}
        disabled={!!busy}
        style={has ? { backgroundImage: `url("${value.urlSmall || value.url}")`, backgroundPosition: `center ${position}` } : undefined}
      >
        {busy ? (
          <span className="a-img-cta">
            <Loader2 className="a-spin" size={22} aria-hidden="true" /> {busy}
          </span>
        ) : has ? (
          <span className="a-img-cta small">
            <Camera size={16} aria-hidden="true" /> Replace
          </span>
        ) : (
          <span className="a-img-cta">
            <ImagePlus size={26} aria-hidden="true" />
            <b>Add photo</b>
            <small>{fallbackNote || "Take a photo or choose one"}</small>
          </span>
        )}
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => choose(e.target.files)} />

      <div className="a-img-actions">
        {has && (
          <button
            type="button"
            className="a-btn small"
            disabled={!!busy}
            onClick={() =>
              setEditing({
                src: editableSrc(value.original || value.url),
                initial: value.original && value.edit ? value.edit : undefined,
              })
            }
          >
            <Crop size={15} aria-hidden="true" /> Crop & rotate
          </button>
        )}
        {freeSearch !== undefined && (
          <button type="button" className="a-btn small" disabled={!!busy} onClick={() => setPicking(true)}>
            <Search size={15} aria-hidden="true" /> Find a free photo
          </button>
        )}
      </div>

      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}

      {has && (
        <div className="a-img-meta">
          <input
            className="a-input"
            value={value.alt}
            maxLength={160}
            placeholder="Describe the photo, e.g. Plumber fixing a leak under a sink"
            aria-label={`Description of ${label}`}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
          />
          <div className="a-focus-row">
            <span className="a-label">Keep in view on small screens</span>
            <Segmented
              label="Keep in view"
              value={value.focus ?? "center"}
              onChange={(focus) => onChange({ ...value, focus })}
              options={[
                { value: "top", label: "Top" },
                { value: "center", label: "Middle" },
                { value: "bottom", label: "Bottom" },
              ]}
            />
          </div>
          {value.credit && (
            <p className="a-credit">
              Free photo by {value.credit.author} ({value.credit.licence}). The credit is shown on the page.
            </p>
          )}
        </div>
      )}
      {hint && <p className="a-hint">{hint}</p>}

      {editing && (
        <PhotoEditor
          src={editing.src}
          ratios={RATIOS[shape]}
          initial={editing.initial}
          onCancel={() => {
            if (editing.src.startsWith("blob:")) URL.revokeObjectURL(editing.src);
            setEditing(null);
          }}
          onDone={saveEdited}
          title={label}
        />
      )}
      {picking && (
        <FreePhotoPicker
          initialQuery={freeSearch || nameHint}
          nameHint={nameHint}
          onClose={() => setPicking(false)}
          onPick={(image) => {
            setPicking(false);
            onChange({ ...image, alt: value.alt || image.alt });
          }}
        />
      )}
    </div>
  );
}
