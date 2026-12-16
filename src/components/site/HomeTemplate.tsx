import { ArrowRight, Check, Clock3, Phone, Plus, ShieldCheck, Star, Users } from "lucide-react";
import type { ReactNode } from "react";
import { bgVars, pick, telHref, whatsappHref } from "../../lib/site";
import type { NavCounty, PageContent, PageKind, SiteJob, SiteSettings } from "../../lib/types";
import Brand from "./Brand";
import ContactForm from "./ContactForm";
import Footer from "./Footer";
import HomeHeader from "./HomeHeader";
import LocalGuide from "./LocalGuide";
import RecentJobs, { type PlaceLookup } from "./RecentJobs";
import PhotoCredit from "./PhotoCredit";
import WhatsAppIcon from "./WhatsAppIcon";

/*
 * Homepage and county page layout (same design as the Oxfordshire
 * homepage). Every word and photo comes from the admin panel.
 */

const TRUST_ICONS = [ShieldCheck, Clock3, Users, Star];

export default function HomeTemplate({
  kind,
  path,
  countySlug,
  content,
  settings,
  nav,
  jobs,
  places,
  preview = false,
}: {
  kind: PageKind;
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
  const areasImage = pick(content.areas.featureImage);
  const slot = (label: string, field: string, has: boolean) =>
    preview ? { "data-slot": `${has ? "Change" : "Add"}: ${label}`, "data-field": field } : {};

  const links =
    kind === "home"
      ? nav.flatMap((county) => [{ name: county.name, path: county.path }, ...county.towns])
      : nav.find((county) => county.path === path)?.towns ?? [];

  const wa = whatsappHref(settings.whatsappNumber, settings.whatsappMessage);
  const faqs = content.faqs.filter((faq) => faq.question && faq.answer);

  return (
    <main
      style={{
        ...bgVars("hero", hero),
        ...bgVars("about", about),
        ...bgVars("areas", areasImage),
      }}
    >
      <HomeHeader settings={settings} nav={nav} current="page" preview={preview} />

      <section className="hero" {...slot("Hero background", "hero.image", !!hero)}>
        <div className="heroDark" />
        {hero?.credit && <PhotoCredit credit={hero.credit} />}
        <div className="container heroGrid">
          <div className="heroContent">
            <p className="eyebrow light">{content.hero.eyebrow}</p>
            <h1>
              {content.hero.headingStart} <span>{content.hero.headingHighlight}</span>
              {content.hero.headingEnd && (
                <>
                  <br />
                  {content.hero.headingEnd}
                </>
              )}
            </h1>
            <p className="heroDescription">{content.hero.intro}</p>
            <div className="heroActions">
              <button type="button" className="primaryButton" data-call>
                <Phone size={22} />
                <span>
                  <strong>CALL NOW</strong>
                  <small>Plumber available 24/7</small>
                </span>
              </button>
              {settings.whatsappNumber && (
                <a className="heroWhatsApp" href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${settings.brandName}`}>
                  <WhatsAppIcon />
                  <span>WhatsApp Us</span>
                </a>
              )}
              <div className="speak">
                <div className="circleIcon">
                  <Phone size={22} />
                </div>
                <span>
                  Speak to a local
                  <br />
                  plumber now
                </span>
              </div>
            </div>
          </div>

          <div className="heroBrand">
            <Brand
              logo={settings.logo}
              brandName={settings.brandName}
              className="companyLogo"
              wordmarkClassName="epsWordmarkHero"
              preview={preview}
            />
            <button type="button" className="callout calloutWithNumbers" data-call aria-label="Choose a phone number to call">
              <Clock3 className="calloutClock" size={43} aria-hidden="true" />
              <span className="calloutText">
                <strong>24/7 CALL-OUT</strong>
                <span className="calloutTagline">{settings.tagline.replace(/·/g, "|")}</span>
                {settings.phones.map((phone) => (
                  <span key={phone.number} className="calloutPhone">
                    <Phone size={17} />
                    {phone.display}
                  </span>
                ))}
              </span>
            </button>
          </div>
        </div>
      </section>

      <section className="trustBar">
        <div className="container trustGrid">
          {settings.trust.slice(0, 4).map((item, index) => {
            const Icon = TRUST_ICONS[index] ?? ShieldCheck;
            return <TrustItem key={item.title} icon={<Icon />} title={item.title} text={item.text} />;
          })}
        </div>
      </section>

      <section className="services section" id="services">
        <div className="container">
          <p className="eyebrow center">{content.services.kicker}</p>
          <h2 className="sectionTitle">{content.services.heading}</h2>
          {content.services.intro && <p className="sectionIntro">{content.services.intro}</p>}
          <div className="serviceGrid">
            {content.services.cards.map((service, index) => {
              const image = pick(service.image, settings.defaultImages.services[index]);
              return (
                <article className="serviceCard" key={service.title + index}>
                  <div
                    className={`serviceImage${image ? "" : " epsEmptyImage"}`}
                    role="img"
                    aria-label={image?.alt || service.title}
                    style={image ? { backgroundImage: `url("${image.urlSmall || image.url}")` } : undefined}
                    {...slot(service.title, `services.cards.${index}.image`, !!image)}
                  />
                  <div className="serviceBody">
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
        </div>
      </section>

      <RecentJobs jobs={jobs} heading={content.jobs.heading} place={content.name} places={places} />

      <section className="about section" id="about">
        <div className="container">
          <div className="aboutGrid">
            <div>
              <p className="eyebrow">{content.about.kicker}</p>
              <h2>{content.about.heading}</h2>
              {content.about.intro && <p className="aboutIntro">{content.about.intro}</p>}
              <ul className="checkList">
                {content.about.bullets.filter(Boolean).map((bullet) => (
                  <li key={bullet}>
                    <span>
                      <Check size={14} />
                    </span>
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
            <div
              className="vanImage"
              role={about ? "img" : undefined}
              aria-label={about?.alt || undefined}
              {...slot("About photo", "about.image", !!about)}
            />
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section epsFaqs" id="faqs">
          <div className="container">
            <p className="eyebrow center">FREQUENTLY ASKED QUESTIONS</p>
            <h2 className="sectionTitle">Questions About Plumbing in {content.name}</h2>
            <div className="epsFaqList">
              {faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>
                    {faq.question}
                    <Plus size={18} aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="areas" id="areas" {...slot("Areas background", "areas.featureImage", !!areasImage)}>
        <div className="container areaContent">
          <div>
            <p className="eyebrow light">{content.areas.kicker}</p>
            <h2>{content.areas.heading}</h2>
            {content.areas.intro && <p>{content.areas.intro}</p>}
            {links.length > 0 && (
              <nav aria-label="Plumbing location pages" className="epsAreaLinks">
                {links.map((link) => (
                  <a key={link.path} href={link.path}>
                    {link.name}
                  </a>
                ))}
              </nav>
            )}
          </div>
          <button type="button" className="outlineButton" data-call>
            <Phone size={17} />
            CALL NOW
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <section className="contactSection section" id="contact">
        <div className="container epsContactGrid">
          <div className="epsContactCopy">
            <p className="eyebrow">NEED A LOCAL PLUMBER?</p>
            <h2>{content.contact.heading}</h2>
            <p>{content.contact.text}</p>
            <button type="button" className="primaryButton" data-call>
              <Phone size={21} />
              <span>
                <strong>CALL NOW</strong>
                <small>Choose a phone number</small>
              </span>
              <ArrowRight size={21} />
            </button>
            <div className="epsContactNumbers">
              {settings.phones.map((phone) => (
                <a key={phone.number} href={telHref(phone.number)}>
                  <Phone size={16} /> {phone.display}
                </a>
              ))}
            </div>
          </div>
          <ContactForm page={path} />
        </div>
      </section>

      <LocalGuide content={content} nav={nav} currentPath={path} countyPath={countySlug ? `/${countySlug}` : undefined} />

      <Footer settings={settings} nav={nav} />
    </main>
  );
}

function TrustItem({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="trustItem">
      <div>{icon}</div>
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
    </div>
  );
}
