// Shared types. Safe to import from server and client code.

/** A photo stored by the admin panel. Empty url = placeholder. */
export type Img = {
  url: string;
  /** Smaller copy (max 640px) for cards and phones. */
  urlSmall?: string;
  width?: number;
  height?: number;
  alt: string;
  /** Which part of the photo to keep in view when it is cropped. */
  focus?: "top" | "center" | "bottom";
  /** Full-size photo as uploaded, so it can be re-cropped later without losing quality. */
  original?: string;
  /** Last crop/rotate settings, so the editor reopens where it was left. */
  edit?: PhotoEdit;
  /** Credit for free-licence photos, shown on the page. */
  credit?: PhotoCredit;
};

export type PhotoEdit = {
  /** Quarter turns clockwise (0-3). */
  turns: number;
  /** Fine rotation in degrees (-15 to 15). */
  straighten: number;
  /** Crop box as fractions of the rotated photo (0-1). */
  x: number;
  y: number;
  w: number;
  h: number;
};

export type PhotoCredit = {
  author: string;
  licence: string;
  licenceUrl: string;
  /** Page the photo came from (e.g. Wikimedia Commons). */
  source: string;
};

export const EMPTY_IMG: Img = { url: "", alt: "" };

export type ServiceCard = {
  title: string;
  description: string;
  /** Leave empty to use the site-wide photo for this service. */
  image: Img;
};

export type Faq = { question: string; answer: string };

export type Problem = { title: string; text: string };

export type PageKind = "home" | "county" | "town";

/**
 * Everything on a home, county or town page.
 * Templates ignore sections that do not apply to their layout.
 */
export type PageContent = {
  /** Place name used on the page, e.g. "Leamington Spa". */
  name: string;
  /** Words used when searching for a free photo of this place. */
  photoSearch: string;
  seo: {
    title: string;
    description: string;
    /** Picture shown when the page is shared on social media. */
    shareImage: Img;
  };
  hero: {
    eyebrow: string;
    /** First part of the main heading (H1). */
    headingStart: string;
    /** Highlighted part of the heading (shown in red). */
    headingHighlight: string;
    /** Last part of the heading. */
    headingEnd: string;
    intro: string;
    image: Img;
  };
  services: {
    kicker: string;
    heading: string;
    intro: string;
    cards: ServiceCard[];
  };
  jobs: { heading: string };
  about: {
    kicker: string;
    heading: string;
    intro: string;
    bullets: string[];
    image: Img;
  };
  areas: {
    kicker: string;
    heading: string;
    intro: string;
    places: string[];
    featureHeading: string;
    featureText: string;
    featureLabel: string;
    featureImage: Img;
  };
  faqs: Faq[];
  contact: {
    heading: string;
    text: string;
  };
  guide: {
    heading: string;
    intro: string[];
    problemsHeading: string;
    problems: Problem[];
    emergencyHeading: string;
    steps: string[];
  };
};

export type PageRecord = {
  id: string;
  kind: PageKind;
  /** County slug for county and town pages. */
  county: string;
  /** Last part of the URL. Empty for the homepage. */
  slug: string;
  /** Full URL path, e.g. "/warwickshire/rugby". */
  path: string;
  draft: PageContent;
  live: PageContent | null;
  /** Live path (may differ from `path` until the next publish). */
  livePath: string | null;
  published: boolean;
  needsReview: boolean;
  position: number;
  updatedAt: string;
  publishedAt: string | null;
};

/** What the public site needs to know about a page. */
export type PublicPage = {
  id: string;
  kind: PageKind;
  county: string;
  path: string;
  content: PageContent;
};

export type NavCounty = {
  name: string;
  path: string;
  towns: { name: string; path: string }[];
  /** True for the linked sister website (links go to another domain). */
  external?: boolean;
};

export type Phone = { display: string; number: string };

export type SiteSettings = {
  brandName: string;
  tagline: string;
  phones: Phone[];
  whatsappNumber: string;
  whatsappMessage: string;
  enquiryEmail: string;
  logo: Img;
  /** Optional wider logo for desktop headers. */
  logoWide: Img;
  trust: { title: string; text: string }[];
  defaultImages: {
    services: Img[];
    about: Img;
  };
  analytics: {
    ga4Id: string;
    searchConsoleCode: string;
  };
  /** The sister website (Oxfordshire), linked from menus, footers and area sections. */
  linkedSite: {
    show: boolean;
    name: string;
    county: string;
    url: string;
    note: string;
    links: { name: string; url: string }[];
  };
  schemaDescription: string;
  footerText: string;
  privacy: string;
};

export type SiteJob = {
  id: string;
  /** County slug. */
  county: string;
  /** Town page path, or "" for the county page only. */
  townPath: string;
  area: string;
  jobType: string;
  headline: string;
  description: string;
  completed: string;
  emergency: boolean;
  published: boolean;
  photos: JobPhoto[];
  createdAt: string;
  updatedAt: string;
};

export type JobPhoto = {
  url: string;
  urlSmall: string;
  width: number;
  height: number;
  alt: string;
};

export type Enquiry = {
  id: number;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  postcode: string;
  message: string;
  page: string;
  read: boolean;
  emailed: boolean;
};

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };
