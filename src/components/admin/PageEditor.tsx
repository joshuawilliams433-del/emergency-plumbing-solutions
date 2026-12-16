"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Eye,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  ListChecks,
  MapPin,
  Megaphone,
  Monitor,
  Phone as PhoneIcon,
  Search,
  Smartphone,
  Tablet,
  Undo2,
  Wrench,
  X,
} from "lucide-react";
import {
  changeSlugAction,
  discardDraftAction,
  publishPageAction,
  saveDraftAction,
  unpublishPageAction,
} from "../../app/admin/actions";
import { canPublish, runChecks, type OtherPage } from "../../lib/checks";
import type { PageContent, PageRecord, SiteSettings } from "../../lib/types";
import ImageField from "./ImageField";
import { ChipList, LineList, ObjectList } from "./lists";
import { Field, TextArea, TextInput, TopBar, useToast } from "./ui";

/*
 * Page editor with autosave and live preview.
 * - Typing saves a draft automatically; the live page only changes when
 *   Publish is pressed.
 * - The preview shows the draft exactly as visitors will see it. Tapping
 *   a red photo label in the preview jumps to that photo here.
 */

type SectionId = "seo" | "hero" | "services" | "about" | "areas" | "faqs" | "cta" | "guide";

/** Which section holds each field (for jumping from the preview). */
const FIELD_SECTION: Record<string, SectionId> = {
  name: "seo",
  slug: "seo",
  seo: "seo",
  hero: "hero",
  services: "services",
  jobs: "services",
  about: "about",
  areas: "areas",
  faqs: "faqs",
  contact: "cta",
  guide: "guide",
};

function setIn<T>(obj: T, path: (string | number)[], value: unknown): T {
  if (!path.length) return value as T;
  const [key, ...rest] = path;
  const source = obj as unknown as Record<string | number, unknown>;
  const copy = (Array.isArray(obj) ? [...(obj as unknown[])] : { ...source }) as Record<string | number, unknown>;
  copy[key] = setIn(source[key], rest, value);
  return copy as unknown as T;
}

const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function PageEditor({
  initial,
  others,
  settings,
  siteUrl,
  countyName,
}: {
  initial: PageRecord;
  others: OtherPage[];
  settings: SiteSettings;
  siteUrl: string;
  countyName: string;
}) {
  const [page, setPage] = useState(initial);
  const [content, setContent] = useState<PageContent>(initial.draft);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [savedAt, setSavedAt] = useState(initial.updatedAt);
  const [open, setOpen] = useState<Set<SectionId>>(new Set());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState<"phone" | "tablet" | "desktop">("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [wide, setWide] = useState(false);
  const [slugText, setSlugText] = useState(initial.slug);
  const toast = useToast();
  const frames = useRef<HTMLIFrameElement[]>([]);
  const first = useRef(true);

  const set = useCallback((path: string, value: unknown) => {
    setContent((old) => setIn(old, path.split(".").map((part) => (/^\d+$/.test(part) ? Number(part) : part)), value));
  }, []);

  /* ---------- Autosave ---------- */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        const result = await saveDraftAction(page.id, content);
        if (result.ok) {
          setSaveState("saved");
          setSavedAt(result.data);
          frames.current.forEach((frame) => frame?.contentWindow?.postMessage({ type: "eps-preview-reload" }, window.location.origin));
        } else {
          setSaveState("error");
          toast.show(result.error, true);
        }
      } catch {
        setSaveState("error");
      }
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, page.id]);

  // Warn before leaving with unsaved typing.
  useEffect(() => {
    if (saveState !== "saving") return;
    const handler = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  // The side-by-side preview is only loaded on big screens.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1180px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const showToast = useRef(toast.show);
  useEffect(() => {
    showToast.current = toast.show;
  });

  /* ---------- Jump to a field (from the preview or the Photos screen) ---------- */
  useEffect(() => {
    function focusField(field: string) {
      if (field.startsWith("settings:")) {
        showToast.current("The logo is set in Settings, so it's the same on every page.");
        return;
      }
      const section = FIELD_SECTION[field.split(".")[0]];
      if (!section) return;
      setPreviewOpen(false);
      setOpen((old) => new Set([...old, section]));
      setTimeout(() => {
        const el = document.getElementById(`f-${field}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.classList.add("a-flash");
        setTimeout(() => el?.classList.remove("a-flash"), 1600);
      }, 150);
    }
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== "eps-preview-field") return;
      focusField(String(event.data.field || ""));
    }
    if (window.location.hash.startsWith("#f-")) focusField(decodeURIComponent(window.location.hash.slice(3)));
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  /* ---------- Checks ---------- */
  const { checks } = useMemo(() => runChecks(page.kind, content, others, page.path), [page.kind, content, others, page.path]);
  const ready = canPublish(checks);
  const problems = checks.filter((check) => check.level !== "ok");
  const changed = !page.live || JSON.stringify(page.live) !== JSON.stringify(content) || page.livePath !== page.path;
  const status = !page.published ? "offline" : changed ? "changes" : "live";

  function toggle(id: SectionId) {
    setOpen((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function publish() {
    if (!ready) {
      toast.show("Fix the items marked in red in the checklist first.", true);
      document.getElementById("a-checklist")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setBusy(true);
    const result = await publishPageAction(page.id, content);
    setBusy(false);
    if (result.ok) {
      setPage(result.data);
      toast.show(page.published ? "Changes are live." : "Page published. It's now on the website.");
    } else toast.show(result.error, true);
  }

  async function run(action: () => Promise<{ ok: true; data: PageRecord } | { ok: false; error: string }>, done: string) {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (result.ok) {
      setPage(result.data);
      setContent(result.data.draft);
      setSlugText(result.data.slug);
      setPreviewKey((key) => key + 1);
      toast.show(done);
    } else toast.show(result.error, true);
  }

  const name = content.name || "this place";
  const fullUrl = `${siteUrl}${page.path === "/" ? "/" : page.path}`;
  const serviceFallback = (index: number) =>
    settings.defaultImages.services[index]?.url
      ? "Empty = uses the site-wide photo from Settings"
      : "Empty = striped placeholder until a photo is added";

  const section = (id: SectionId, icon: ReactNode, title: string, summary: string, body: ReactNode) => (
    <section className={`a-sec${open.has(id) ? " open" : ""}`} id={`s-${id}`}>
      <button type="button" className="a-sec-head" onClick={() => toggle(id)} aria-expanded={open.has(id)}>
        <span className="a-sec-icon">{icon}</span>
        <span className="a-sec-text">
          <b>{title}</b>
          <small>{summary}</small>
        </span>
        <ChevronDown className="a-sec-chev" size={20} aria-hidden="true" />
      </button>
      {open.has(id) && <div className="a-sec-body">{body}</div>}
    </section>
  );

  const preview = (where: "side" | "full") => (
    <iframe
      key={`${where}-${previewKey}`}
      ref={(el) => {
        if (el) frames.current[where === "side" ? 0 : 1] = el;
      }}
      src={`/preview/${page.id}`}
      title="Preview of this page"
      className="a-frame"
    />
  );

  return (
    <div className="a-editor-page">
      <TopBar
        title={content.name || "Page"}
        site={page.kind === "home" ? "Homepage" : page.kind === "county" ? "County page" : countyName}
        back="/admin/eps"
        backLabel="Pages"
        right={
          <button type="button" className="a-btn a-only-small" onClick={() => setPreviewOpen(true)}>
            <Eye size={17} aria-hidden="true" /> Preview
          </button>
        }
      />

      <div className="a-editor">
        <div className="a-editor-form">
          {/* Status + checklist */}
          <div className="a-status-card" id="a-checklist">
            <div className="a-status-top">
              <span className={`a-pill ${status}`}>
                {status === "live" ? "Live" : status === "changes" ? "Live · unpublished changes" : "Not published"}
              </span>
              {page.needsReview && <span className="a-pill review">Needs checking</span>}
              {page.published && (
                <a href={page.livePath ?? page.path} target="_blank" rel="noreferrer" className="a-mini-link">
                  View live <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </div>
            {page.needsReview && (
              <p className="a-review-note">
                This page was written for you as a starting point. Read it through, correct any local details, add
                your photos, then press <b>Publish</b> to confirm it.
              </p>
            )}
            <ul className="a-checks">
              {(problems.length ? problems : checks).map((check) => (
                <li key={check.text} className={check.level}>
                  {check.level === "block" ? (
                    <CircleAlert size={17} aria-hidden="true" />
                  ) : check.level === "warn" ? (
                    <AlertTriangle size={17} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={17} aria-hidden="true" />
                  )}
                  <span>{check.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {section(
            "seo",
            <Search size={19} />,
            "Web address & Google",
            content.seo.title || "Title and description shown in Google",
            <>
              <Field label="Place name" hint="Used in headings, menus and links." id="f-name">
                <TextInput value={content.name} onChange={(v) => set("name", v)} maxLength={60} />
              </Field>
              {page.kind !== "home" && (
                <Field
                  label="Web address"
                  id="f-slug"
                  hint={
                    page.livePath && page.livePath !== page.path
                      ? `When you publish, the old address ${page.livePath} will automatically forward here.`
                      : "Changing this after Google has found the page is fine: the old address forwards to the new one."
                  }
                >
                  <div className="a-slug">
                    <span>{page.kind === "town" ? `/${page.county}/` : "/"}</span>
                    <input
                      className="a-input"
                      value={slugText}
                      onChange={(e) => setSlugText(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                    />
                    <button
                      type="button"
                      className="a-btn"
                      disabled={busy || slugText === page.slug || !slugText}
                      onClick={() => run(() => changeSlugAction(page.id, slugText), "Address changed. Publish to make it live.")}
                    >
                      Change
                    </button>
                  </div>
                </Field>
              )}
              <Field label="Google title" count={content.seo.title.length} max={60} id="f-seo.title" hint="The blue link in Google results. Put the main search words first.">
                <TextInput value={content.seo.title} onChange={(v) => set("seo.title", v)} maxLength={120} />
              </Field>
              <Field label="Google description" count={content.seo.description.length} max={160} id="f-seo.description" hint="The grey text under the link. Say what you do, where, and why to call.">
                <TextArea value={content.seo.description} onChange={(v) => set("seo.description", v)} rows={3} />
              </Field>
              <div className="a-serp" aria-label="How this page may look in Google">
                <small>{fullUrl.replace(/^https?:\/\//, "")}</small>
                <b>{content.seo.title || "Page title"}</b>
                <p>{content.seo.description || "Description of the page…"}</p>
              </div>
              <ImageField
                id="f-seo.shareImage"
                label="Sharing photo"
                hint="Shown when the page is shared on WhatsApp or Facebook. Leave empty to use the top photo."
                value={content.seo.shareImage}
                onChange={(v) => set("seo.shareImage", v)}
                nameHint={`${name} plumber`}
                wide
              />
            </>
          )}

          {section(
            "hero",
            <Megaphone size={19} />,
            "Top of page",
            content.hero.image.url ? "Background photo, heading and opening text" : "Add the big background photo",
            <>
              <ImageField
                id="f-hero.image"
                label="Background photo"
                hint="A landmark or street in this area works best. Landscape photos look best."
                value={content.hero.image}
                onChange={(v) => set("hero.image", v)}
                nameHint={`${name} emergency plumber`}
                wide
                freeSearch={content.photoSearch || name}
              />
              <Field label="Words to search for free photos" hint="Used by Find a free photo and by Load free background photos.">
                <TextInput value={content.photoSearch} onChange={(v) => set("photoSearch", v)} />
              </Field>
              <Field label="Small line above the heading">
                <TextInput value={content.hero.eyebrow} onChange={(v) => set("hero.eyebrow", v)} />
              </Field>
              <div className="a-heading-parts" id="f-hero.headingStart">
                <Field label="Heading (start)">
                  <TextInput value={content.hero.headingStart} onChange={(v) => set("hero.headingStart", v)} />
                </Field>
                <Field label="Heading (red words)">
                  <TextInput value={content.hero.headingHighlight} onChange={(v) => set("hero.headingHighlight", v)} />
                </Field>
                <Field label="Heading (end)">
                  <TextInput value={content.hero.headingEnd} onChange={(v) => set("hero.headingEnd", v)} />
                </Field>
              </div>
              <p className="a-h1-preview">
                {content.hero.headingStart} <em>{content.hero.headingHighlight}</em> {content.hero.headingEnd}
              </p>
              <Field label="Opening paragraph" id="f-hero.intro" hint="Two sentences. Mention the town and what you fix.">
                <TextArea value={content.hero.intro} onChange={(v) => set("hero.intro", v)} />
              </Field>
            </>
          )}

          {section(
            "services",
            <Wrench size={19} />,
            "Services",
            `${content.services.cards.length} service cards`,
            <>
              <Field label="Small line">
                <TextInput value={content.services.kicker} onChange={(v) => set("services.kicker", v)} />
              </Field>
              <Field label="Heading">
                <TextInput value={content.services.heading} onChange={(v) => set("services.heading", v)} />
              </Field>
              <Field label="Introduction">
                <TextArea value={content.services.intro} onChange={(v) => set("services.intro", v)} />
              </Field>
              <ObjectList
                items={content.services.cards}
                onChange={(v) => set("services.cards", v)}
                itemLabel="Service"
                addLabel="Add a service"
                max={8}
                make={() => ({ title: "", description: "", image: { url: "", alt: "" } })}
                render={(card, update, index) => (
                  <div id={`f-services.cards.${index}.image`}>
                    <Field label="Title">
                      <TextInput value={card.title} onChange={(v) => update({ ...card, title: v })} />
                    </Field>
                    <Field label="Short description">
                      <TextArea value={card.description} rows={2} onChange={(v) => update({ ...card, description: v })} />
                    </Field>
                    <ImageField
                      label="Photo"
                      value={card.image}
                      onChange={(v) => update({ ...card, image: v })}
                      nameHint={`${card.title} ${name}`}
                      fallbackNote={serviceFallback(index)}
                    />
                  </div>
                )}
              />
              <Field label="Recent jobs heading" hint="Jobs are added under Recent Work. This section hides itself until there's a job for this page.">
                <TextInput value={content.jobs.heading} onChange={(v) => set("jobs.heading", v)} />
              </Field>
            </>
          )}

          {section(
            "about",
            <PhoneIcon size={19} />,
            "Why choose us",
            `${content.about.bullets.filter(Boolean).length} ticks and a photo`,
            <>
              <Field label="Small line">
                <TextInput value={content.about.kicker} onChange={(v) => set("about.kicker", v)} />
              </Field>
              <Field label="Heading">
                <TextInput value={content.about.heading} onChange={(v) => set("about.heading", v)} />
              </Field>
              <Field label="Paragraph">
                <TextArea value={content.about.intro} onChange={(v) => set("about.intro", v)} />
              </Field>
              <Field label="Ticked points">
                <LineList items={content.about.bullets} onChange={(v) => set("about.bullets", v)} addLabel="Add a point" />
              </Field>
              <ImageField
                id="f-about.image"
                label="Photo"
                value={content.about.image}
                onChange={(v) => set("about.image", v)}
                nameHint={`plumber ${name}`}
                shape="photo"
                fallbackNote={settings.defaultImages.about.url ? "Empty = uses the van photo from Settings" : undefined}
              />
            </>
          )}

          {section(
            "areas",
            <MapPin size={19} />,
            "Areas covered",
            `${content.areas.places.length} places listed`,
            <>
              <Field label="Small line">
                <TextInput value={content.areas.kicker} onChange={(v) => set("areas.kicker", v)} />
              </Field>
              <Field label="Heading">
                <TextInput value={content.areas.heading} onChange={(v) => set("areas.heading", v)} />
              </Field>
              <Field label="Introduction" id="f-areas.intro">
                <TextArea value={content.areas.intro} onChange={(v) => set("areas.intro", v)} />
              </Field>
              <Field
                label={page.kind === "town" ? "Nearby areas and villages" : "Places mentioned"}
                id="f-areas.places"
                hint={page.kind === "town" ? "Shown as buttons on the page and told to Google as areas you serve." : "Links to your town pages are added automatically."}
              >
                <ChipList items={content.areas.places} onChange={(v) => set("areas.places", v)} placeholder="Type a place, then Add" />
              </Field>
              {page.kind === "town" && (
                <>
                  <Field label="Side box heading">
                    <TextInput value={content.areas.featureHeading} onChange={(v) => set("areas.featureHeading", v)} />
                  </Field>
                  <Field label="Side box text">
                    <TextArea value={content.areas.featureText} onChange={(v) => set("areas.featureText", v)} />
                  </Field>
                  <Field label="Label on the photo">
                    <TextInput value={content.areas.featureLabel} onChange={(v) => set("areas.featureLabel", v)} />
                  </Field>
                </>
              )}
              <ImageField
                id="f-areas.featureImage"
                label={page.kind === "town" ? "Side box photo" : "Areas band background"}
                hint={page.kind === "town" ? "The small photo beside the list of areas." : "Shown faintly behind the dark blue band."}
                value={content.areas.featureImage}
                onChange={(v) => set("areas.featureImage", v)}
                nameHint={`${name} area`}
                wide={page.kind !== "town"}
                freeSearch={content.photoSearch || name}
              />
            </>
          )}

          {section(
            "faqs",
            <HelpCircle size={19} />,
            "Questions & answers",
            `${content.faqs.length} questions`,
            <div id="f-faqs">
              <p className="a-hint">Real questions customers in {name} ask. Local ones help this page stand out in Google.</p>
              <ObjectList
                items={content.faqs}
                onChange={(v) => set("faqs", v)}
                itemLabel="Question"
                addLabel="Add a question"
                make={() => ({ question: "", answer: "" })}
                render={(faq, update) => (
                  <>
                    <Field label="Question">
                      <TextInput value={faq.question} onChange={(v) => update({ ...faq, question: v })} />
                    </Field>
                    <Field label="Answer">
                      <TextArea value={faq.answer} onChange={(v) => update({ ...faq, answer: v })} />
                    </Field>
                  </>
                )}
              />
            </div>
          )}

          {section(
            "cta",
            <PhoneIcon size={19} />,
            "Call to action",
            content.contact.heading,
            <>
              <Field label="Heading">
                <TextInput value={content.contact.heading} onChange={(v) => set("contact.heading", v)} />
              </Field>
              <Field label="Text">
                <TextArea value={content.contact.text} onChange={(v) => set("contact.text", v)} rows={2} />
              </Field>
            </>
          )}

          {section(
            "guide",
            <ListChecks size={19} />,
            "Local guide",
            "The local wording that makes this page unique",
            <>
              <p className="a-hint">
                This is the most important part for Google. Write about the homes, streets and plumbing problems
                you actually see in {name}. Don&apos;t copy it from another page.
              </p>
              <Field label="Heading">
                <TextInput value={content.guide.heading} onChange={(v) => set("guide.heading", v)} />
              </Field>
              <div id="f-guide.intro">
                {content.guide.intro.map((paragraph, index) => (
                  <Field key={index} label={`Paragraph ${index + 1}`}>
                    <TextArea
                      value={paragraph}
                      rows={4}
                      onChange={(v) => set(`guide.intro.${index}`, v)}
                      placeholder={index === 0 ? "What are the homes like here? Old terraces, new estates, cottages…" : "What else is local about the work here?"}
                    />
                  </Field>
                ))}
              </div>
              <Field label="Problems heading">
                <TextInput value={content.guide.problemsHeading} onChange={(v) => set("guide.problemsHeading", v)} />
              </Field>
              <div id="f-guide.problems">
                <ObjectList
                  items={content.guide.problems}
                  onChange={(v) => set("guide.problems", v)}
                  itemLabel="Problem"
                  addLabel="Add a problem"
                  max={6}
                  make={() => ({ title: "", text: "" })}
                  render={(problem, update) => (
                    <>
                      <Field label="Title">
                        <TextInput value={problem.title} onChange={(v) => update({ ...problem, title: v })} />
                      </Field>
                      <Field label="Explanation">
                        <TextArea value={problem.text} onChange={(v) => update({ ...problem, text: v })} />
                      </Field>
                    </>
                  )}
                />
              </div>
              <Field label="Emergency steps heading">
                <TextInput value={content.guide.emergencyHeading} onChange={(v) => set("guide.emergencyHeading", v)} />
              </Field>
              <Field label="Steps">
                <LineList items={content.guide.steps} onChange={(v) => set("guide.steps", v)} addLabel="Add a step" multiline />
              </Field>
            </>
          )}

          <div className="a-danger">
            {page.live && changed && (
              <button
                type="button"
                className="a-btn"
                disabled={busy}
                onClick={() => {
                  if (window.confirm("Throw away your changes and go back to the live wording?"))
                    run(() => discardDraftAction(page.id), "Changes thrown away.");
                }}
              >
                <Undo2 size={16} aria-hidden="true" /> Undo all changes
              </button>
            )}
            {page.published && page.kind !== "home" && (
              <button
                type="button"
                className="a-btn"
                disabled={busy}
                onClick={() => {
                  if (window.confirm("Take this page off the website? You can publish it again later."))
                    run(() => unpublishPageAction(page.id), "Page taken offline.");
                }}
              >
                <X size={16} aria-hidden="true" /> Take offline
              </button>
            )}
          </div>
        </div>

        {/* Desktop: preview beside the form */}
        <aside className="a-editor-preview">
          <div className="a-preview-tools">
            <span>
              <ImageIcon size={15} aria-hidden="true" /> Tap a red label to change that photo
            </span>
            <div className="a-seg small" role="radiogroup" aria-label="Preview size">
              {(
                [
                  ["phone", <Smartphone key="p" size={15} />],
                  ["tablet", <Tablet key="t" size={15} />],
                  ["desktop", <Monitor key="d" size={15} />],
                ] as const
              ).map(([value, icon]) => (
                <button key={value} type="button" role="radio" aria-checked={device === value} aria-label={value} className={device === value ? "on" : ""} onClick={() => setDevice(value)}>
                  {icon}
                </button>
              ))}
            </div>
          </div>
          {wide && <ScaledFrame device={device}>{preview("side")}</ScaledFrame>}
        </aside>
      </div>

      {/* Phone: full-screen preview */}
      {previewOpen && (
        <div className="a-preview-full" role="dialog" aria-label="Preview">
          <div className="a-preview-full-bar">
            <b>Preview</b>
            <small>Tap a red label to change that photo</small>
            <button type="button" className="a-btn" onClick={() => setPreviewOpen(false)}>
              Done
            </button>
          </div>
          {preview("full")}
        </div>
      )}

      <div className="a-actionbar">
        <span className={`a-save ${saveState}`}>
          {saveState === "saving" ? "Saving…" : saveState === "error" ? "Not saved, check connection" : `Draft saved ${fmtTime(savedAt)}`}
        </span>
        <button type="button" className="a-btn a-only-small" onClick={() => setPreviewOpen(true)}>
          <Eye size={17} aria-hidden="true" /> Preview
        </button>
        <button
          type="button"
          className={`a-btn primary${ready ? "" : " blocked"}`}
          disabled={busy || saveState === "saving" || (status === "live" && !changed && !page.needsReview)}
          onClick={publish}
        >
          <Link2 size={17} aria-hidden="true" />
          {status === "live" && !changed
            ? page.needsReview
              ? "Confirm & publish"
              : "Published"
            : page.published
              ? "Publish changes"
              : "Publish page"}
        </button>
      </div>
      {toast.node}
    </div>
  );
}

const WIDTHS = { phone: 390, tablet: 820, desktop: 1280 };

/** Shows the preview at real phone/tablet/desktop width, scaled to fit. */
function ScaledFrame({ device, children }: { device: keyof typeof WIDTHS; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 800 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const width = WIDTHS[device];
  const scale = size.w > 0 ? Math.min(1, size.w / width) : 1;
  return (
    <div ref={box} className="a-frame-box">
      <div
        className={`a-frame-scale ${device}`}
        style={{ width, height: size.h / scale, transform: `scale(${scale})`, left: Math.max(0, (size.w - width * scale) / 2) }}
      >
        {children}
      </div>
    </div>
  );
}
