"use client";

import { useState } from "react";
import { BarChart3, Building2, Image as ImageIcon, Link2, Phone, ShieldCheck, Trash2 } from "lucide-react";
import { saveSettingsAction } from "../../app/admin/actions";
import { SERVICE_NAMES } from "../../lib/defaults";
import type { SiteSettings } from "../../lib/types";
import ImageField from "./ImageField";
import { ObjectList } from "./lists";
import { Field, Switch, TextArea, TextInput, useToast } from "./ui";

/* Site-wide settings: used on every page of Emergency Plumbing Solutions. */
export default function SettingsForm({ initial, siteUrl }: { initial: SiteSettings; siteUrl: string }) {
  const [s, setS] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const toast = useToast();

  function update(change: Partial<SiteSettings>) {
    setS((old) => ({ ...old, ...change }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    const result = await saveSettingsAction(s);
    setSaving(false);
    if (result.ok) {
      setS(result.data);
      setDirty(false);
      toast.show("Settings saved. Every page now uses them.");
    } else toast.show(result.error, true);
  }

  return (
    <div className="a-settings">
      <section className="a-card">
        <h2>
          <Building2 size={19} aria-hidden="true" /> Business
        </h2>
        <Field label="Business name">
          <TextInput value={s.brandName} onChange={(v) => update({ brandName: v })} />
        </Field>
        <Field label="Short tagline" hint="Shown under 24/7 in the header.">
          <TextInput value={s.tagline} onChange={(v) => update({ tagline: v })} />
        </Field>
        <Field label="Footer text">
          <TextInput value={s.footerText} onChange={(v) => update({ footerText: v })} />
        </Field>
        <Field label="Description for Google (business details)" hint="Used in the structured data Google reads.">
          <TextArea value={s.schemaDescription} onChange={(v) => update({ schemaDescription: v })} />
        </Field>
      </section>

      <section className="a-card">
        <h2>
          <Phone size={19} aria-hidden="true" /> Phone, WhatsApp & email
        </h2>
        {s.phones.map((phone, index) => (
          <div className="a-two" key={index}>
            <Field label={`Phone ${index + 1} as shown`}>
              <TextInput
                value={phone.display}
                onChange={(v) => update({ phones: s.phones.map((p, i) => (i === index ? { ...p, display: v } : p)) })}
              />
            </Field>
            <Field label="Number to dial">
              <div className="a-inline">
                <TextInput
                  value={phone.number}
                  inputMode="tel"
                  onChange={(v) => update({ phones: s.phones.map((p, i) => (i === index ? { ...p, number: v } : p)) })}
                />
                {s.phones.length > 1 && (
                  <button type="button" className="a-icon-btn danger" aria-label="Remove number" onClick={() => update({ phones: s.phones.filter((_, i) => i !== index) })}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </Field>
          </div>
        ))}
        {s.phones.length < 3 && (
          <button type="button" className="a-add" onClick={() => update({ phones: [...s.phones, { display: "", number: "" }] })}>
            + Add another number
          </button>
        )}
        <Field label="WhatsApp number" hint="International format without the +, e.g. 447572890280. Leave empty to hide WhatsApp buttons.">
          <TextInput value={s.whatsappNumber} inputMode="tel" onChange={(v) => update({ whatsappNumber: v })} />
        </Field>
        <Field label="WhatsApp starting message">
          <TextInput value={s.whatsappMessage} onChange={(v) => update({ whatsappMessage: v })} />
        </Field>
        <Field label="Send website enquiries to" hint="Enquiries always appear under Enquiries here too, even before email is set up.">
          <TextInput value={s.enquiryEmail} type="email" onChange={(v) => update({ enquiryEmail: v })} />
        </Field>
      </section>

      <section className="a-card">
        <h2>
          <ImageIcon size={19} aria-hidden="true" /> Logo & shared photos
        </h2>
        <p className="a-hint">Until a logo is added, the business name is shown in bold letters.</p>
        <ImageField id="f-logo" label="Logo (square or tall)" value={s.logo} onChange={(v) => update({ logo: v })} nameHint="logo" shape="logo" />
        <ImageField label="Wide logo for headers (optional)" value={s.logoWide} onChange={(v) => update({ logoWide: v })} nameHint="logo-wide" shape="logo" />
        <p className="a-hint">These photos are used on every page unless a page has its own.</p>
        {SERVICE_NAMES.map((name, index) => (
          <ImageField
            key={name}
            id={`f-service-${index}`}
            label={`${name} photo`}
            value={s.defaultImages.services[index] ?? { url: "", alt: "" }}
            onChange={(v) => {
              const services = [...s.defaultImages.services];
              services[index] = v;
              update({ defaultImages: { ...s.defaultImages, services } });
            }}
            nameHint={name}
          />
        ))}
        <ImageField
          id="f-van"
          label="Van / team photo (Why choose us)"
          value={s.defaultImages.about}
          onChange={(v) => update({ defaultImages: { ...s.defaultImages, about: v } })}
          nameHint="plumbing van"
          shape="photo"
        />
      </section>

      <section className="a-card">
        <h2>
          <ShieldCheck size={19} aria-hidden="true" /> Trust points
        </h2>
        <p className="a-hint">The four points in the blue bar under the top photo.</p>
        {s.trust.map((item, index) => (
          <div className="a-two" key={index}>
            <Field label={`Point ${index + 1}`}>
              <TextInput value={item.title} onChange={(v) => update({ trust: s.trust.map((t, i) => (i === index ? { ...t, title: v } : t)) })} />
            </Field>
            <Field label="Small text">
              <TextInput value={item.text} onChange={(v) => update({ trust: s.trust.map((t, i) => (i === index ? { ...t, text: v } : t)) })} />
            </Field>
          </div>
        ))}
      </section>

      <section className="a-card">
        <h2>
          <Link2 size={19} aria-hidden="true" /> Oxfordshire website links
        </h2>
        <p className="a-hint">
          These links appear in the Areas menus, the footer, the homepage area list and the links at the bottom of
          every page, so visitors and Google can see both websites belong to the same team.
        </p>
        <Switch
          label="Show links to the Oxfordshire website"
          checked={s.linkedSite.show}
          onChange={(v) => update({ linkedSite: { ...s.linkedSite, show: v } })}
        />
        <div className="a-two">
          <Field label="Menu heading">
            <TextInput value={s.linkedSite.county} onChange={(v) => update({ linkedSite: { ...s.linkedSite, county: v } })} />
          </Field>
          <Field label="Website name">
            <TextInput value={s.linkedSite.name} onChange={(v) => update({ linkedSite: { ...s.linkedSite, name: v } })} />
          </Field>
        </div>
        <Field label="Website address">
          <TextInput value={s.linkedSite.url} onChange={(v) => update({ linkedSite: { ...s.linkedSite, url: v } })} />
        </Field>
        <Field label="Line shown in the footer">
          <TextArea value={s.linkedSite.note} rows={2} onChange={(v) => update({ linkedSite: { ...s.linkedSite, note: v } })} />
        </Field>
        <span className="a-label">Town links</span>
        <ObjectList
          items={s.linkedSite.links}
          onChange={(links) => update({ linkedSite: { ...s.linkedSite, links } })}
          itemLabel="Link"
          addLabel="Add a link"
          make={() => ({ name: "", url: s.linkedSite.url })}
          render={(link, change) => (
            <div className="a-two">
              <Field label="Town">
                <TextInput value={link.name} onChange={(v) => change({ ...link, name: v })} />
              </Field>
              <Field label="Address">
                <TextInput value={link.url} onChange={(v) => change({ ...link, url: v })} />
              </Field>
            </div>
          )}
        />
      </section>

      <section className="a-card">
        <h2>
          <BarChart3 size={19} aria-hidden="true" /> Google Analytics & Search Console
        </h2>
        <p className="a-hint">
          These belong to this website only. The Oxfordshire site keeps its own.
        </p>
        <Field
          label="Google Analytics measurement ID"
          hint="In Google Analytics: Admin → Data streams → your website. Looks like G-ABC123XYZ. Phone clicks, WhatsApp clicks and form enquiries are tracked automatically."
        >
          <TextInput value={s.analytics.ga4Id} placeholder="G-XXXXXXXXXX" onChange={(v) => update({ analytics: { ...s.analytics, ga4Id: v } })} />
        </Field>
        <Field
          label="Search Console verification code"
          hint={`In Search Console add the property ${siteUrl}, choose "HTML tag" and paste the whole tag or just the code.`}
        >
          <TextInput
            value={s.analytics.searchConsoleCode}
            placeholder='<meta name="google-site-verification" content="…">'
            onChange={(v) => update({ analytics: { ...s.analytics, searchConsoleCode: v } })}
          />
        </Field>
        <p className="a-hint">
          Sitemap for Search Console: <b>{siteUrl}/sitemap.xml</b>
        </p>
      </section>

      <section className="a-card">
        <h2>Privacy notice</h2>
        <Field label="Wording" hint="Shown at /privacy. Leave a blank line between paragraphs.">
          <TextArea value={s.privacy} rows={10} onChange={(v) => update({ privacy: v })} />
        </Field>
      </section>

      <div className="a-actionbar">
        <span className="a-save">{dirty ? "Unsaved changes" : "All saved"}</span>
        <button type="button" className="a-btn primary" disabled={saving || !dirty} onClick={save}>
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
      {toast.node}
    </div>
  );
}
