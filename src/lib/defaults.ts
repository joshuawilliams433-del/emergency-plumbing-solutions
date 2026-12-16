import { EMPTY_IMG, type Img, type PageContent, type PageKind, type ServiceCard, type SiteSettings } from "./types";

/** The live web address. Change SITE_URL in Vercel once the domain is bought. */
export const SITE_URL = (process.env.SITE_URL || "https://emergencyplumbingsolutions.uk").replace(/\/$/, "");

export const img = (alt = ""): Img => ({ ...EMPTY_IMG, alt });

export const SERVICE_NAMES = [
  "Burst Pipes",
  "Leaks & Pipe Repairs",
  "Heating Services",
  "Bathrooms",
  "General Plumbing",
] as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: "Emergency Plumbing Solutions",
  tagline: "DAY OR NIGHT",
  phones: [
    { display: "07544 814500", number: "07544814500" },
    { display: "07572 890280", number: "07572890280" },
  ],
  whatsappNumber: "447572890280",
  whatsappMessage: "Hi, I found you through your website and need help with a plumbing problem.",
  enquiryEmail: "contact@emergencyplumbingsolutions.uk",
  logo: img("Emergency Plumbing Solutions"),
  logoWide: img("Emergency Plumbing Solutions"),
  trust: [
    { title: "Fully Insured", text: "On every job" },
    { title: "24/7 Availability", text: "Day or night" },
    { title: "25+ Years' Experience", text: "Over 25 years in plumbing" },
    { title: "Clear Upfront Pricing", text: "No hidden costs" },
  ],
  defaultImages: {
    services: SERVICE_NAMES.map((name) => img(name)),
    about: img("Our plumbing van"),
  },
  analytics: { ga4Id: "", searchConsoleCode: "" },
  linkedSite: {
    show: true,
    name: "Oxfordshire Plumbing Solutions",
    county: "Oxfordshire",
    url: "https://oxfordshireplumbingsolutions.co.uk",
    note: "In Oxfordshire we trade as Oxfordshire Plumbing Solutions. Same team, same phone numbers.",
    links: [
      { name: "Banbury", url: "https://oxfordshireplumbingsolutions.co.uk/" },
      { name: "Oxford", url: "https://oxfordshireplumbingsolutions.co.uk/oxford" },
      { name: "Bicester", url: "https://oxfordshireplumbingsolutions.co.uk/bicester" },
      { name: "Witney", url: "https://oxfordshireplumbingsolutions.co.uk/witney" },
      { name: "Abingdon", url: "https://oxfordshireplumbingsolutions.co.uk/abingdon" },
      { name: "Chipping Norton", url: "https://oxfordshireplumbingsolutions.co.uk/chipping-norton" },
    ],
  },
  schemaDescription:
    "24/7 emergency and general plumbing across Warwickshire and Northamptonshire: burst pipes, leaks, heating repairs, bathrooms and general plumbing.",
  footerText: "Emergency and general plumbing in Warwickshire and Northamptonshire.",
  privacy: `We only collect the details you choose to send us through this website: your name, phone number, email address, postcode and message. We use them to reply to your enquiry and to arrange any work you ask for. We do not sell or share them with anyone else.

Enquiries are stored securely and deleted when they are no longer needed for the job or our records.

If you agree to analytics cookies, we use Google Analytics to understand how visitors use the site (for example, which pages lead to phone calls). You can change your choice at any time with the "Cookie settings" link at the bottom of every page.

To see, correct or delete the information we hold about you, email us at the address on our contact form.`,
};

/** Five standard service cards. Photos fall back to the site-wide ones. */
export function defaultServices(): ServiceCard[] {
  return [
    { title: "Burst Pipes", description: "Fast response to minimise water damage to your property.", image: img() },
    { title: "Leaks & Pipe Repairs", description: "Find and fix leaks, big or small.", image: img() },
    { title: "Heating Services", description: "Radiators, valves, pumps and heating system repairs.", image: img() },
    { title: "Bathrooms", description: "Bathroom installations, repairs and upgrades.", image: img() },
    { title: "General Plumbing", description: "Taps, toilets, showers, cylinders, pipes and more.", image: img() },
  ];
}

/** A blank page of the given kind, with sensible headings but no local text. */
export function blankContent(kind: PageKind, name: string, countyName = ""): PageContent {
  const isTown = kind === "town";
  return {
    name,
    photoSearch: name,
    seo: {
      // Google shows the business name above the title, so the title can
      // focus on the search words.
      title: `Emergency Plumber ${name} | 24/7 Local Plumbers`,
      description: "",
      shareImage: img(),
    },
    hero: {
      eyebrow: "24/7 EMERGENCY PLUMBERS",
      headingStart: isTown ? "Emergency Plumber in" : "Need an Emergency Plumber in",
      headingHighlight: isTown ? name : `${name}?`,
      headingEnd: "Available 24/7",
      intro: "",
      image: img(`${name}`),
    },
    services: {
      kicker: `OUR PLUMBING SERVICES IN ${name.toUpperCase()}`,
      heading: `Professional Plumbing Services in ${name}`,
      intro: "",
      cards: defaultServices(),
    },
    jobs: { heading: isTown ? `Recent Plumbing Jobs in and Around ${name}` : `Recent Plumbing Jobs Across ${name}` },
    about: {
      kicker: "WHY CHOOSE EMERGENCY PLUMBING SOLUTIONS?",
      heading: `Your Local ${name} Plumber`,
      intro: "",
      bullets: [
        "Emergency plumbing enquiries, day or night",
        `Serving ${name} and nearby ${isTown ? "communities" : "towns"}`,
        "Over 25 years' plumbing experience",
        "Prices agreed before we start",
        "Friendly, tidy and reliable",
      ],
      image: img(),
    },
    areas: {
      kicker: isTown ? `AREAS WE COVER AROUND ${name.toUpperCase()}` : "AREAS WE COVER",
      heading: isTown ? `Plumbers in ${name} & Nearby Areas` : `Plumbers Across ${name}`,
      intro: "",
      places: [],
      featureHeading: `Plumbers Near You in ${name}`,
      featureText: "",
      featureLabel: name.toUpperCase(),
      featureImage: img(name),
    },
    faqs: isTown
      ? [
          {
            question: `Do you offer 24/7 emergency plumbing in ${name}?`,
            answer: `Yes. You can call us day or night about urgent plumbing problems in ${name}. We'll talk through the problem and confirm when we can attend.`,
          },
          {
            question: "How quickly can you get to me?",
            answer: "It depends on where you are, the calls we already have and the traffic. Ring us and we'll give you an honest arrival time.",
          },
        ]
      : [],
    contact: {
      heading: isTown ? `Need an Emergency Plumber in ${name}?` : "Get in Touch Today",
      text: "Available 24/7 for emergency call-outs and general plumbing enquiries.",
    },
    guide: {
      heading: isTown ? `Plumbing in ${name}` : `Plumbing Across ${name}`,
      intro: ["", ""],
      problemsHeading: `Plumbing Problems We're Often Called to in ${name}`,
      problems: [
        { title: "", text: "" },
        { title: "", text: "" },
        { title: "", text: "" },
      ],
      emergencyHeading: `What to Do in a Plumbing Emergency${countyName || isTown ? ` in ${name}` : ""}`,
      steps: [
        "Turn the water off at the stopcock. It's usually under the kitchen sink, or where the supply pipe comes into the house.",
        "If water is near sockets, lights or the fuse board, switch the electricity off at the mains and keep clear.",
        "Open the cold taps to drain the pipes, and catch what you can with buckets and towels.",
        "Call us on either number, or send us a photo on WhatsApp.",
      ],
    },
  };
}

/**
 * Fills any missing fields in stored content from the blank template,
 * so older pages keep working when new fields are added.
 */
export function normaliseContent(kind: PageKind, raw: Partial<PageContent> | null | undefined): PageContent {
  const base = blankContent(kind, raw?.name || "");
  const value = (raw ?? {}) as Record<string, unknown>;
  const merged = { ...base } as Record<string, unknown>;
  for (const key of Object.keys(base) as (keyof PageContent)[]) {
    const incoming = value[key];
    if (incoming === undefined || incoming === null) continue;
    const template = base[key];
    merged[key] =
      template && typeof template === "object" && !Array.isArray(template) && typeof incoming === "object" && !Array.isArray(incoming)
        ? { ...(template as object), ...(incoming as object) }
        : incoming;
  }
  return merged as PageContent;
}

export function mergeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  const value = raw ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...value,
    analytics: { ...DEFAULT_SETTINGS.analytics, ...(value.analytics ?? {}) },
    defaultImages: {
      ...DEFAULT_SETTINGS.defaultImages,
      ...(value.defaultImages ?? {}),
    },
    linkedSite: { ...DEFAULT_SETTINGS.linkedSite, ...(value.linkedSite ?? {}) },
  };
}
