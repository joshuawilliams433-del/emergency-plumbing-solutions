import { ArrowRight, Check, ChevronDown, Clock3, MapPin, Phone, Plus, ShieldCheck, Star, Users, Wrench } from "lucide-react";
import { bgVars, pick, telHref, whatsappHref } from "../../lib/site";
import type { NavCounty, PageContent, SiteJob, SiteSettings } from "../../lib/types";
import Brand from "./Brand";
import ContactForm from "./ContactForm";
import Footer from "./Footer";
import LocalGuide from "./LocalGuide";
import RecentJobs, { type PlaceLookup } from "./RecentJobs";
import PhotoCredit from "./PhotoCredit";
import WhatsAppIcon from "./WhatsAppIcon";
import styles from "./town.module.css";

/*
 * Town page layout (same design as the Oxfordshire Bicester page).
 * One template for every town: each page's words and photos come from
 * the admin panel, so new towns need no code.
 */

const TRUST_ICONS = [ShieldCheck, Clock3, Users, Star];

export default function TownTemplate({
  path,
  countySlug,
  content,
  settings,
  nav,
  jobs,
  places,
  preview = false,
}: {
  path: string;
  countySlug: string;
  content: PageContent;
  settings: SiteSettings;
  nav: NavCounty[];
  jobs: SiteJob[];
  places: PlaceLookup;
  preview?: boolean;
}) {
  const hero = pick(content.hero.image);
  const about = pick(content.about.image, settings.defaultImages.about);
  const feature = pick(content.areas.featureImage);
  const slot = (label: string, field: string, has: boolean) =>
    preview ? { "data-slot": `${has ? "Change" : "Add"}: ${label}`, "data-field": field } : {};
  const wa = whatsappHref(settings.whatsappNumber, settings.whatsappMessage);
  const county = nav.find((item) => item.path === `/${countySlug}`);
  const faqs = content.faqs.filter((faq) => faq.question && faq.answer);
  const name = content.name;

  return (
    <div
      className={styles.page}
      style={{ ...bgVars("hero", hero), ...bgVars("about", about), ...bgVars("feature", feature, true) }}
    >
      <header className={styles.siteHeader}>
        <div className={styles.headerTop}>
          <a href="/" className={styles.brand} aria-label={`${settings.brandName} homepage`}>
            <Brand
              logo={settings.logoWide.url ? settings.logoWide : settings.logo}
              brandName={settings.brandName}
              wordmarkClassName="epsWordmarkTown"
              preview={preview}
            />
          </a>
          <div className={styles.headerRight}>
            <div className={styles.emergencyInfo}>
              <Clock3 size={40} />
              <div>
                <strong>24/7</strong>
                <span>EMERGENCY PLUMBING</span>
                <small>{settings.tagline}</small>
              </div>
            </div>
            <div className={styles.topContact}>
              <button type="button" className={styles.topCall} data-call>
                <Phone size={18} /> CALL NOW <ArrowRight size={17} />
              </button>
              {settings.phones.map((phone) => (
                <a href={telHref(phone.number)} key={phone.number}>
                  <Phone size={16} />
                  {phone.display}
                </a>
              ))}
            </div>
          </div>
        </div>

        <nav className={styles.nav} aria-label={`${name} page navigation`}>
          <a href="/">Home</a>
          <a href="#services">Services</a>
          <details className={`${styles.areasNav} epsAreasDetails`}>
            <summary>
              Areas <ChevronDown size={13} />
            </summary>
            <div className={`${styles.areasDropdown} epsTownAreas`}>
              {nav.map((group) => (
                <div key={group.path}>
                  <a href={group.path} className="epsAreasCounty">
                    {group.name}
                  </a>
                  {group.towns.map((town) => (
                    <a key={town.path} href={town.path} aria-current={town.path === path ? "page" : undefined}>
                      {town.name}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </details>
          <a href="/recent-work" className={styles.navStack}>
            Recent Work
          </a>
          <a href="#faqs">FAQs</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="town-title">
          <div
            className={styles.heroPhoto}
            role={hero ? "img" : undefined}
            aria-label={hero?.alt || undefined}
            {...slot("Hero background", "hero.image", !!hero)}
          />
          <div className={styles.heroShade} />
          <div className={styles.heroContent}>
            <span className={styles.eyebrowLight}>{content.hero.eyebrow}</span>
            <h1 id="town-title">
              {splitLead(content.hero.headingStart)}
              <br />
              <em>{content.hero.headingHighlight}</em>
              {content.hero.headingEnd && (
                <>
                  <br />
                  {content.hero.headingEnd}
                </>
              )}
            </h1>
            <p>{content.hero.intro}</p>
            <button type="button" className={styles.heroCall} data-call>
              <Phone size={26} />
              <span>
                <strong>CALL NOW</strong>
                <small>Local plumber available 24/7</small>
              </span>
              <ArrowRight className={styles.ctaArrow} size={22} />
            </button>
            {settings.whatsappNumber && (
              <a className={styles.heroWhatsApp} href={wa} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${settings.brandName} on WhatsApp`}>
                <WhatsAppIcon />
                <span>WhatsApp Us</span>
              </a>
            )}
          </div>
          {hero?.credit && <PhotoCredit credit={hero.credit} />}
          <button type="button" className={styles.heroCallout} data-call>
            <Clock3 size={39} />
            <span>
              <strong>24/7 CALL-OUT</strong>
              <small>{settings.tagline}</small>
              {settings.phones.map((phone) => (
                <b key={phone.number}>
                  <Phone size={16} />
                  {phone.display}
                </b>
              ))}
            </span>
          </button>
        </section>

        <section className={styles.trustBar} aria-label="Why customers choose us">
          {settings.trust.slice(0, 4).map((item, index) => {
            const Icon = TRUST_ICONS[index] ?? ShieldCheck;
            return (
              <div key={item.title}>
                <Icon />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
              </div>
            );
          })}
        </section>

        <section id="services" className={styles.services}>
          <p className={styles.kicker}>{content.services.kicker}</p>
          <h2>{content.services.heading}</h2>
          {content.services.intro && <p className={styles.sectionIntro}>{content.services.intro}</p>}
          <div className={styles.serviceCards}>
            {content.services.cards.map((service, index) => {
              const image = pick(service.image, settings.defaultImages.services[index]);
              return (
                <article className={styles.serviceCard} key={service.title + index}>
                  {image ? (
                    <img
                      src={image.urlSmall || image.url}
                      alt={image.alt || ""}
                      loading="lazy"
                      width={280}
                      height={160}
                      style={{ objectPosition: `center ${image.focus === "top" ? "15%" : image.focus === "bottom" ? "85%" : "50%"}` }}
                      {...slot(service.title, `services.cards.${index}.image`, true)}
                    />
                  ) : (
                    <div className="epsCardPlaceholder" {...slot(service.title, `services.cards.${index}.image`, false)} />
                  )}
                  <div>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <button type="button" aria-label={`Call about ${service.title}`} data-call>
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <RecentJobs jobs={jobs} heading={content.jobs.heading} place={name} places={places} />

        <section id="about" className={styles.about}>
          <div className={styles.aboutCopy}>
            <p className={styles.kicker}>{content.about.kicker}</p>
            <h2>{content.about.heading}</h2>
            {content.about.intro && <p>{content.about.intro}</p>}
            <ul>
              {content.about.bullets.filter(Boolean).map((item) => (
                <li key={item}>
                  <span>
                    <Check size={13} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div
            className={styles.vanPhoto}
            role={about ? "img" : undefined}
            aria-label={about?.alt || undefined}
            {...slot("About photo", "about.image", !!about)}
          />
        </section>

        <section id="nearby" className={styles.nearby}>
          <div className={styles.nearbyLeft}>
            <p className={styles.kicker}>{content.areas.kicker}</p>
            <h2>{content.areas.heading}</h2>
            {content.areas.intro && <p>{content.areas.intro}</p>}
            <div className={styles.areaPills}>
              {content.areas.places.filter(Boolean).map((place) => (
                <span key={place}>{place}</span>
              ))}
            </div>
            {county && (
              <p className="epsBackToCounty">
                <MapPin size={14} aria-hidden="true" /> Part of our{" "}
                <a href={county.path}>{county.name} plumbing</a> coverage.
              </p>
            )}
          </div>
          <aside className={styles.nearbyFeature}>
            <div className={styles.cityPhoto} {...slot("Area photo", "areas.featureImage", !!pick(content.areas.featureImage))}>
              <MapPin size={35} />
              <strong>{content.areas.featureLabel}</strong>
            </div>
            <h3>{content.areas.featureHeading}</h3>
            {content.areas.featureText && <p>{content.areas.featureText}</p>}
          </aside>
        </section>

        <div className={styles.lowerColumns}>
          <section id="contact-form" className={styles.reviews}>
            <p className={styles.kicker}>SEND US A MESSAGE</p>
            <ContactForm page={path} heading={`Plumbing Help in ${name}`} />
          </section>
          <section id="faqs" className={styles.faqs}>
            <p className={styles.kicker}>FREQUENTLY ASKED QUESTIONS — {name.toUpperCase()}</p>
            {faqs.map((faq) => (
              <details className={styles.faq} key={faq.question}>
                <summary>
                  {faq.question}
                  <Plus size={17} />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </section>
        </div>

        <section id="contact" className={styles.bottomCta}>
          <Wrench className={styles.bottomWrench} size={53} />
          <div className={styles.bottomMessage}>
            <h2>{content.contact.heading}</h2>
            <p>{content.contact.text}</p>
          </div>
          <button type="button" data-call>
            <Phone size={23} />
            <span>
              <strong>CALL NOW</strong>
              <small>Local plumber available 24/7</small>
            </span>
            <ArrowRight size={17} />
          </button>
          <div className={styles.bottomNumbers}>
            {settings.phones.map((phone) => (
              <a key={phone.number} href={telHref(phone.number)}>
                <Phone size={17} />
                {phone.display}
              </a>
            ))}
          </div>
        </section>

        <LocalGuide content={content} nav={nav} currentPath={path} countyPath={`/${countySlug}`} />
      </main>

      <Footer settings={settings} nav={nav} />
    </div>
  );
}

/** "Emergency Plumber in" → "Emergency" / "Plumber in", as on the Oxfordshire pages. */
function splitLead(text: string) {
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return text;
  return (
    <>
      {words.slice(0, -2).join(" ")}
      <br />
      {words.slice(-2).join(" ")}
    </>
  );
}
