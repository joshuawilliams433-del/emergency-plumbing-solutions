"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Camera, ChevronsUp, Clock3, Copy, Crop, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { RATIOS, editableSrc } from "./ImageField";
import PhotoEditor from "./PhotoEditor";
import { oxonJobQuickAction, saveOxonJobAction, saveSiteJobAction, siteJobQuickAction } from "../../app/admin/actions";
import { JOB_TYPES, MONTH_NAMES, formatCompleted } from "../../lib/site";
import type { JobPhoto } from "../../lib/types";
import { Empty, Field, Switch, shrinkPhoto, useToast } from "./ui";

/*
 * Recent Work jobs, for either site.
 * - Oxfordshire: one "location page" per job (that site's six pages).
 * - Emergency Plumbing Solutions: a county, and optionally a town in it.
 * Saving updates that site's own pages; nothing is shared between sites.
 */

export type JobView = {
  id: string;
  /** Oxfordshire town slug, or EPS county slug. */
  a: string;
  /** EPS town path ("" = county page only). Unused for Oxfordshire. */
  b: string;
  area: string;
  jobType: string;
  headline: string;
  description: string;
  completed: string;
  emergency: boolean;
  published: boolean;
  photos: JobPhoto[];
};

export type LocationOption = { value: string; label: string; towns?: { value: string; label: string }[] };

type Props = {
  site: "eps" | "oxon";
  jobs: JobView[];
  locations: LocationOption[];
  /** Where each job appears, e.g. "Bicester page". */
  disabledReason?: string;
  siteUrl: string;
};

export default function JobsManager({ site, jobs, locations, disabledReason, siteUrl }: Props) {
  const [editing, setEditing] = useState<JobView | "new" | null>(null);
  const [filter, setFilter] = useState("all");
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [editing]);

  const groupOf = (job: JobView) => (site === "eps" ? job.b || job.a : job.a);
  const label = (job: JobView) => {
    const county = locations.find((option) => option.value === job.a);
    if (site === "oxon") return county?.label ?? job.a;
    const town = county?.towns?.find((option) => option.value === job.b);
    return town ? `${town.label}, ${county?.label}` : `${county?.label ?? job.a} (county page)`;
  };
  const shown = filter === "all" ? jobs : jobs.filter((job) => job.a === filter);

  if (editing) {
    return (
      <>
        <JobForm
          site={site}
          job={editing === "new" ? null : editing}
          locations={locations}
          onCancel={() => setEditing(null)}
          onSaved={(text) => {
            setEditing(null);
            toast.show(text);
            router.refresh();
          }}
        />
        {toast.node}
      </>
    );
  }

  return (
    <div className="a-jobs">
      {disabledReason && <p className="a-banner bad">{disabledReason}</p>}
      <button type="button" className="a-btn primary big" onClick={() => setEditing("new")} disabled={!!disabledReason}>
        <Plus size={22} aria-hidden="true" /> Add completed job
      </button>

      {jobs.length === 0 ? (
        <Empty title="No jobs yet">
          <p>
            Finished a job? Take a photo, press <b>Add completed job</b> and say what you did. It appears on the
            right page automatically.
          </p>
        </Empty>
      ) : (
        <>
          <div className="a-list-head">
            <h2>
              Jobs <span>{jobs.filter((job) => job.published).length} live · {jobs.length} total</span>
            </h2>
            <select className="a-input a-select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show jobs for">
              <option value="all">All {site === "eps" ? "counties" : "pages"}</option>
              {locations.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} ({jobs.filter((job) => job.a === option.value).length})
                </option>
              ))}
            </select>
          </div>
          <p className="a-hint">The first three jobs for each page show as cards. Use the arrows to change the order.</p>
          <ul className="a-job-list">
            {shown.map((job) => (
              <JobRow
                key={job.id}
                site={site}
                job={job}
                where={label(job)}
                first={jobs.filter((other) => groupOf(other) === groupOf(job))[0]?.id === job.id}
                last={jobs.filter((other) => groupOf(other) === groupOf(job)).at(-1)?.id === job.id}
                onEdit={() => setEditing(job)}
                onDone={(text, bad) => {
                  toast.show(text, bad);
                  router.refresh();
                }}
                siteUrl={siteUrl}
              />
            ))}
          </ul>
        </>
      )}
      {toast.node}
    </div>
  );
}

function JobRow({
  site,
  job,
  where,
  first,
  last,
  onEdit,
  onDone,
  siteUrl,
}: {
  site: "eps" | "oxon";
  job: JobView;
  where: string;
  first: boolean;
  last: boolean;
  onEdit: () => void;
  onDone: (text: string, bad?: boolean) => void;
  siteUrl: string;
}) {
  const [pending, start] = useTransition();
  const quick = site === "eps" ? siteJobQuickAction : oxonJobQuickAction;
  function run(change: Parameters<typeof quick>[1], done: string) {
    start(async () => {
      const result = await quick(job.id, change);
      if (result.ok) onDone(done);
      else onDone(result.error, true);
    });
  }
  async function copy() {
    const text = `${job.headline}\n\n${job.description}\n\n${where} · ${formatCompleted(job.completed)}\n${siteUrl}/recent-work`;
    try {
      await navigator.clipboard.writeText(text);
      onDone("Copied. Paste it into Facebook or Instagram with the photos.");
    } catch {
      onDone("Couldn't copy on this device.", true);
    }
  }
  const photo = job.photos[0];
  return (
    <li className={`a-job${job.published ? "" : " off"}${pending ? " busy" : ""}`}>
      <div className="a-job-photo" style={photo ? { backgroundImage: `url("${photo.urlSmall}")` } : undefined}>
        {job.photos.length > 1 && <span>+{job.photos.length - 1}</span>}
      </div>
      <div className="a-job-text">
        <div className="a-job-tags">
          <span className={`a-pill ${job.published ? "live" : "offline"}`}>{job.published ? "Live" : "Hidden"}</span>
          {job.emergency && (
            <span className="a-pill review">
              <Clock3 size={12} aria-hidden="true" /> Emergency
            </span>
          )}
          <span className="a-tag">{job.jobType}</span>
        </div>
        <h3>{job.headline}</h3>
        <p>
          {[job.area, where].filter(Boolean).join(" · ")} · {formatCompleted(job.completed)}
        </p>
      </div>
      <div className="a-job-actions">
        <button type="button" className="a-btn" onClick={onEdit}>
          <Pencil size={15} aria-hidden="true" /> Edit
        </button>
        <button type="button" className="a-btn" onClick={() => run(job.published ? "unpublish" : "publish", job.published ? "Hidden from the website." : "Now live on the website.")}>
          {job.published ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
          {job.published ? "Hide" : "Show"}
        </button>
        <div className="a-icon-group" role="group" aria-label="Order on page">
          <button type="button" onClick={() => run("top", "Moved to the top.")} disabled={first} aria-label="Move to top">
            <ChevronsUp size={16} />
          </button>
          <button type="button" onClick={() => run("up", "Moved up.")} disabled={first} aria-label="Move up">
            <ArrowUp size={16} />
          </button>
          <button type="button" onClick={() => run("down", "Moved down.")} disabled={last} aria-label="Move down">
            <ArrowDown size={16} />
          </button>
        </div>
        <button type="button" className="a-icon-btn" onClick={copy} aria-label="Copy for social media">
          <Copy size={16} />
        </button>
        <button
          type="button"
          className="a-icon-btn danger"
          aria-label="Delete job"
          onClick={() => {
            if (window.confirm(`Delete "${job.headline}" and its photos? This can't be undone.`)) run("delete", "Job deleted.");
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}

type Photo = { key: string; url: string; alt: string; file?: Blob; existing: boolean };

function JobForm({
  site,
  job,
  locations,
  onCancel,
  onSaved,
}: {
  site: "eps" | "oxon";
  job: JobView | null;
  locations: LocationOption[];
  onCancel: () => void;
  onSaved: (text: string) => void;
}) {
  const now = new Date();
  const [completed] = useState(job?.completed ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
  const [month, setMonth] = useState(completed.slice(5, 7));
  const [year, setYear] = useState(completed.slice(0, 4));
  const [a, setA] = useState(job?.a ?? "");
  const [b, setB] = useState(job?.b ?? "");
  const [jobType, setJobType] = useState(job?.jobType ?? "");
  const [emergency, setEmergency] = useState(job?.emergency ?? false);
  const [published, setPublished] = useState(job?.published ?? true);
  const [photos, setPhotos] = useState<Photo[]>(
    (job?.photos ?? []).map((photo) => ({ key: photo.url, url: photo.urlSmall || photo.url, alt: photo.alt, existing: true }))
  );
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const editingPhoto = photos.find((p) => p.key === editingKey);
  const county = locations.find((option) => option.value === a);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setPreparing(true);
    const room = 3 - photos.length;
    const added: Photo[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      const blob = await shrinkPhoto(file, 1600);
      added.push({ key: `${Date.now()}-${Math.random()}`, url: URL.createObjectURL(blob), alt: "", file: blob, existing: false });
    }
    setPhotos((old) => [...old, ...added]);
    setPreparing(false);
    if (input.current) input.current.value = "";
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    form.set("completed", `${year}-${month}`);
    if (site === "oxon") form.set("town", a);
    else {
      form.set("county", a);
      form.set("townPath", b);
    }
    form.set("keep", JSON.stringify(photos.filter((p) => p.existing).map((p) => ({ url: p.key, alt: p.alt }))));
    const fresh = photos.filter((p) => !p.existing);
    form.delete("photos");
    fresh.forEach((p, i) => form.append("photos", p.file!, `photo-${i + 1}.jpg`));
    form.set("newAlts", JSON.stringify(fresh.map((p) => p.alt)));
    setSaving(true);
    try {
      const result = site === "eps" ? await saveSiteJobAction(form) : await saveOxonJobAction(form);
      if (result.ok) onSaved(published ? "Saved. It's live on the website." : "Saved as hidden.");
      else setError(result.error);
    } catch {
      setError("Couldn't save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  const years = Array.from({ length: 4 }, (_, i) => String(now.getFullYear() - i));

  return (
    <form className="a-form a-job-form" onSubmit={submit}>
      <input type="hidden" name="id" value={job?.id ?? ""} />
      <div className="a-form-head">
        <h2>{job ? "Edit job" : "Add completed job"}</h2>
        <button type="button" className="a-icon-btn" onClick={onCancel} aria-label="Close">
          <X size={20} />
        </button>
      </div>

      <div className="a-group">
        <span className="a-label">Photos (up to 3)</span>
        <div className="a-photo-grid">
          {photos.map((photo, index) => (
            <div className="a-photo" key={photo.key}>
              <img src={photo.url} alt="" />
              <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => setPhotos((old) => old.filter((p) => p.key !== photo.key))}>
                <X size={16} />
              </button>
              <button type="button" className="a-photo-edit" onClick={() => setEditingKey(photo.key)}>
                <Crop size={14} aria-hidden="true" /> Crop & rotate
              </button>
              <input
                className="a-input"
                placeholder="What does it show? (optional)"
                value={photo.alt}
                maxLength={160}
                onChange={(e) => setPhotos((old) => old.map((p) => (p.key === photo.key ? { ...p, alt: e.target.value } : p)))}
              />
            </div>
          ))}
          {photos.length < 3 && (
            <button type="button" className="a-photo-add" onClick={() => input.current?.click()} disabled={preparing}>
              <Camera size={26} aria-hidden="true" />
              {preparing ? "Preparing…" : "Add photo"}
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      </div>

      <div className="a-group">
        {site === "oxon" ? (
          <Field label="Which page does it go on?">
            <select className="a-input a-select" value={a} onChange={(e) => setA(e.target.value)} required>
              <option value="">Choose…</option>
              {locations.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <>
            <Field label="County">
              <select
                className="a-input a-select"
                value={a}
                onChange={(e) => {
                  setA(e.target.value);
                  setB("");
                }}
                required
              >
                <option value="">Choose…</option>
                {locations.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Town" hint="Shows on that town's page and on the county page.">
              <select className="a-input a-select" value={b} onChange={(e) => setB(e.target.value)} disabled={!county}>
                <option value="">County page only</option>
                {county?.towns?.map((town) => (
                  <option key={town.value} value={town.value}>
                    {town.label}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label="Area or street (optional)" hint="e.g. Hillmorton, or Kenilworth Road">
          <input className="a-input" name="area" defaultValue={job?.area} maxLength={60} />
        </Field>
        <Field label="Job type">
          <select className="a-input a-select" name="jobType" value={jobType} onChange={(e) => setJobType(e.target.value)} required>
            <option value="">Choose…</option>
            {[...JOB_TYPES, ...(jobType && !JOB_TYPES.includes(jobType as never) ? [jobType] : [])].map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Headline" hint="e.g. Burst pipe under the kitchen floor fixed the same evening">
          <input className="a-input" name="headline" defaultValue={job?.headline} maxLength={110} required />
        </Field>
        <Field label="What did you do?" hint="2–4 sentences in your own words. This is what Google reads.">
          <textarea className="a-input a-textarea" name="description" defaultValue={job?.description} rows={5} maxLength={700} required />
        </Field>
        <Field label="Month completed">
          <div className="a-two">
            <select className="a-input a-select" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">
              {MONTH_NAMES.map((name, i) => (
                <option key={name} value={String(i + 1).padStart(2, "0")}>
                  {name}
                </option>
              ))}
            </select>
            <select className="a-input a-select" value={year} onChange={(e) => setYear(e.target.value)} aria-label="Year">
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
        </Field>
      </div>

      <div className="a-group">
        <Switch name="emergency" label="Emergency call-out?" hint="Adds a red Emergency badge" checked={emergency} onChange={setEmergency} />
        <Switch name="published" label="Show on the website" checked={published} onChange={setPublished} />
      </div>

      {editingPhoto && (
        <PhotoEditor
          src={editingPhoto.existing ? editableSrc(editingPhoto.key) : editingPhoto.url}
          ratios={RATIOS.job}
          title="Job photo"
          onCancel={() => setEditingKey(null)}
          onDone={(blob) => {
            const url = URL.createObjectURL(blob);
            setPhotos((old) =>
              old.map((p) => (p.key === editingPhoto.key ? { key: `${Date.now()}-${Math.random()}`, url, alt: p.alt, file: blob, existing: false } : p))
            );
            setEditingKey(null);
          }}
        />
      )}
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      <div className="a-form-actions">
        <button type="button" className="a-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="a-btn primary" disabled={saving || preparing}>
          {saving ? "Saving…" : "Save job"}
        </button>
      </div>
    </form>
  );
}
