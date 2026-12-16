import "server-only";

import { randomBytes } from "node:crypto";
import type { Runner } from "./db";
import { DEFAULT_SETTINGS, blankContent } from "./defaults";
import { NORTHAMPTONSHIRE, WARWICKSHIRE, type TownSeed } from "./seed-content";
import { SEED_PHOTOS } from "./seed-photos";
import type { PageContent, Problem } from "./types";

/*
 * Starting content. Runs once, when the database is empty.
 * Every page starts marked "Needs checking" so the owner reads it through
 * in the admin panel before confirming it.
 */

function townPage(seed: TownSeed): PageContent {
  const page = blankContent("town", seed.name);
  page.photoSearch = seed.photoSearch;
  page.seo.description = seed.description;
  page.hero.intro = seed.heroIntro;
  page.hero.image.alt = seed.name;
  page.services.intro = seed.servicesIntro;
  page.about.intro = seed.aboutIntro;
  page.areas.intro = seed.areasIntro;
  page.areas.places = seed.places;
  page.areas.featureText = seed.featureText;
  page.guide.heading = seed.guideHeading;
  page.guide.intro = seed.guide;
  page.guide.problems = seed.problems;
  page.faqs = [...page.faqs, ...seed.faqs];
  return page;
}

function countyPage(input: {
  name: string;
  photoSearch: string;
  description: string;
  heroIntro: string;
  servicesIntro: string;
  aboutIntro: string;
  areasIntro: string;
  places: string[];
  guide: [string, string];
  problems: Problem[];
}): PageContent {
  const page = blankContent("county", input.name);
  page.photoSearch = input.photoSearch;
  page.seo.description = input.description;
  page.hero.intro = input.heroIntro;
  page.services.intro = input.servicesIntro;
  page.about.intro = input.aboutIntro;
  page.areas.intro = input.areasIntro;
  page.areas.places = input.places;
  page.guide.intro = input.guide;
  page.guide.problems = input.problems;
  page.contact.text = "Ring either number, send us a WhatsApp, or fill in the form and we will get back to you.";
  return page;
}

const WARWICKSHIRE_PAGE = countyPage({
  name: "Warwickshire",
  photoSearch: "Warwickshire countryside village",
  description:
    "Emergency plumber covering Warwickshire, open 24 hours: Leamington Spa, Warwick, Stratford-upon-Avon, Rugby, Kenilworth, Southam, Shipston-on-Stour and Nuneaton.",
  heroIntro:
    "Emergency Plumbing Solutions covers the whole of Warwickshire, from Nuneaton in the north to Shipston-on-Stour in the south. Burst pipes, leaks, heating, toilets and taps, at any time of day.",
  servicesIntro:
    "From a burst pipe at two in the morning to a dripping tap you have been meaning to get fixed, we cover towns and villages right across the county.",
  aboutIntro:
    "We are an experienced local team. When you ring, you speak to a plumber, and we price the job before we start.",
  areasIntro:
    "Each of our main towns has its own page below. If your town isn't listed, ring us anyway: we cover most of Warwickshire.",
  places: ["Leamington Spa", "Warwick", "Stratford-upon-Avon", "Rugby", "Kenilworth", "Southam", "Shipston-on-Stour", "Nuneaton"],
  guide: [
    "Warwickshire has Regency townhouses in Leamington, timber-framed buildings in Stratford and Warwick, fast-growing estates around Rugby and Nuneaton, and stone cottages towards the Cotswolds. Each type of home has its own common plumbing faults.",
    "Most of the county has hard water, which leaves scale in taps, showers, toilet valves and hot water cylinders. Many of the drips, weak showers and running toilets we are called to come down to limescale.",
  ],
  problems: [
    { title: "Burst and leaking pipes", text: "We find where the water is coming from, turn off the supply and replace the damaged section, then check the pipework nearby." },
    { title: "Heating and radiators", text: "Cold radiators, leaking valves and noisy pipes are some of our most common calls, especially when the heating goes back on in autumn." },
    { title: "Hot water", text: "From older vented cylinders to pressurised ones in new houses, we repair the faults that leave you without hot water." },
    { title: "Toilets, taps and showers", text: "Running toilets, dripping taps and leaking showers waste water and can damage floors. Most are fixed in one visit." },
  ],
});

const NORTHAMPTONSHIRE_PAGE = countyPage({
  name: "Northamptonshire",
  photoSearch: "Northamptonshire village church",
  description:
    "Emergency plumber covering Northamptonshire, open 24 hours: Northampton, Brackley, Daventry, Towcester, Wellingborough, Kettering and Corby.",
  heroIntro:
    "Emergency Plumbing Solutions covers Northamptonshire around the clock, from Brackley and Towcester in the south to Kettering and Corby in the north.",
  servicesIntro:
    "We repair and maintain plumbing in homes and businesses across the county, from Northampton's terraces to the new estates in Corby and Wellingborough.",
  aboutIntro:
    "You deal directly with the plumbers doing the work. We turn up when we say we will and tell you the price before we start.",
  areasIntro:
    "Each of our main towns has its own page below. If your town isn't listed, ring us anyway: we cover most of Northamptonshire.",
  places: ["Northampton", "Brackley", "Daventry", "Towcester", "Wellingborough", "Kettering", "Corby"],
  guide: [
    "Homes in Northamptonshire range from Victorian terraces built during the shoe-making years, through post-war towns such as Corby and the expanded Daventry, to some of the largest new developments in the Midlands.",
    "Water across most of the county is hard, so limescale turns up everywhere: in shower heads, taps, toilet valves and hot water cylinders. Descaling, or fitting the right replacement part, makes a real difference.",
  ],
  problems: [
    { title: "Leaks and burst pipes", text: "We stop the water, find the cause and carry out a proper repair rather than a temporary patch." },
    { title: "Heating that won't heat", text: "From sludged-up radiators to failed pumps and valves, we get the heating working again." },
    { title: "Hot water faults", text: "No hot water, dripping cylinders and failed immersion heaters are all repairs we carry out regularly." },
    { title: "Bathrooms and toilets", text: "Leaking showers, running toilets and blocked wastes are fixed quickly and tidily." },
  ],
});

function homePage(): PageContent {
  const page = blankContent("home", "Warwickshire & Northamptonshire");
  page.photoSearch = "Warwickshire countryside";
  page.seo.title = "Emergency Plumbing Solutions | 24/7 Emergency Plumbers";
  page.seo.description =
    "24 hour emergency plumber covering Warwickshire and Northamptonshire. Burst pipes, leaks, heating, bathrooms and general plumbing. Ring now for a local plumber.";
  page.hero.headingStart = "Need an Emergency";
  page.hero.headingHighlight = "Plumber?";
  page.hero.headingEnd = "Available 24/7";
  page.hero.intro =
    "Emergency Plumbing Solutions covers Warwickshire and Northamptonshire 24 hours a day. We repair burst pipes, leaks, heating, toilets, taps and anything else plumbing related.";
  page.services.kicker = "OUR PLUMBING SERVICES";
  page.services.heading = "Plumbing Services Across Warwickshire & Northamptonshire";
  page.services.intro =
    "We take emergency call-outs at any hour, and we also do general plumbing, heating and bathroom work.";
  page.jobs.heading = "Recent Plumbing Jobs";
  page.about.heading = "Your Local Plumbers";
  page.about.intro =
    "We are an experienced plumbing team covering towns and villages across both counties, and we are the same team behind Oxfordshire Plumbing Solutions.";
  page.about.bullets = [
    "Plumbers available 24/7",
    "Covering Warwickshire and Northamptonshire",
    "Over 25 years' plumbing experience",
    "Prices agreed before we start",
    "Friendly, tidy and reliable",
  ];
  page.areas.heading = "Where We Work";
  page.areas.intro = "Choose your county or town for local information, or ring us to check we cover your address.";
  page.guide.heading = "Emergency and General Plumbing in Two Counties";
  page.guide.intro = [
    "We cover a wide area, from Nuneaton to Shipston-on-Stour and from Corby to Brackley. Wherever you are, ring us first. We will tell you how to make things safe and when we can get to you.",
    "Each town page has information about the homes and plumbing problems we see there, and photos of jobs we have recently done nearby.",
  ];
  page.guide.problemsHeading = "Plumbing Problems We Fix Every Week";
  page.guide.problems = [
    { title: "Burst pipes", text: "Turn off the stopcock, switch off electrics near the water and ring us straight away." },
    { title: "Leaks", text: "From a dripping joint to water through the ceiling, we trace leaks and repair them properly." },
    { title: "Heating", text: "Cold radiators, noisy pipes and leaking valves are repaired quickly." },
  ];
  page.guide.emergencyHeading = "What to Do in a Plumbing Emergency";
  return page;
}

export async function seedIfEmpty(run: Runner): Promise<void> {
  const existing = await run("SELECT COUNT(*)::int AS count FROM pages");
  if (Number(existing[0]?.count ?? 0) > 0) return;

  const settings = await run("SELECT site FROM settings WHERE site = 'eps'");
  if (!settings.length) {
    await run("INSERT INTO settings (site, data) VALUES ('eps', $1)", [JSON.stringify(DEFAULT_SETTINGS)]);
  }

  const now = new Date().toISOString();
  const insert = async (kind: string, county: string, slug: string, path: string, content: PageContent, position: number) => {
    // Starting background photo for the page (free licence, credited).
    const photo = SEED_PHOTOS[kind === "home" ? "home" : slug];
    if (photo) content.hero.image = { ...photo };
    await run(
      `INSERT INTO pages (id, kind, county, slug, path, draft, live, live_path, published, needs_review, position, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $5, true, true, $7, $8)
       ON CONFLICT (path) DO NOTHING`,
      [randomBytes(6).toString("hex"), kind, county, slug, path, JSON.stringify(content), position, now]
    );
  };

  await insert("home", "", "", "/", homePage(), 0);
  await insert("county", "warwickshire", "warwickshire", "/warwickshire", WARWICKSHIRE_PAGE, 0);
  await insert("county", "northamptonshire", "northamptonshire", "/northamptonshire", NORTHAMPTONSHIRE_PAGE, 1);
  for (const [index, town] of WARWICKSHIRE.entries()) {
    await insert("town", "warwickshire", town.slug, `/warwickshire/${town.slug}`, townPage(town), index + 1);
  }
  for (const [index, town] of NORTHAMPTONSHIRE.entries()) {
    await insert("town", "northamptonshire", town.slug, `/northamptonshire/${town.slug}`, townPage(town), index + 1);
  }
}
