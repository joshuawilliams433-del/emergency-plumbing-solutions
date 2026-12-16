import type { Faq, Problem } from "./types";

/*
 * Starting wording for every town and county page.
 * Each town is written separately. Nothing here is copied between towns.
 * The owner should read each page and correct any local detail before
 * confirming it in the admin panel.
 */

export type TownSeed = {
  name: string;
  slug: string;
  /** Search words used to find a free background photo of the town. */
  photoSearch: string;
  description: string;
  heroIntro: string;
  servicesIntro: string;
  aboutIntro: string;
  areasIntro: string;
  places: string[];
  featureText: string;
  guideHeading: string;
  guide: [string, string];
  problems: Problem[];
  faqs: Faq[];
};

export const WARWICKSHIRE: TownSeed[] = [
  {
    name: "Leamington Spa",
    slug: "leamington-spa",
    photoSearch: "Leamington Spa Parade",
    description:
      "Emergency plumber in Leamington Spa, open 24 hours. Leaks, burst pipes, heating and bathroom repairs in the Old Town, Lillington, Whitnash, Milverton and Cubbington.",
    heroIntro:
      "If water is coming through a ceiling or the heating has stopped, ring us. We cover all of Leamington Spa at any hour, including nights and weekends.",
    servicesIntro:
      "We work in the townhouses off the Parade, the flats they have been split into, and the family homes in Lillington and Whitnash.",
    aboutIntro:
      "A lot of our Leamington work is in converted flats, where a leak in one flat soon reaches the one below. We find the source first, then repair it.",
    areasIntro: "As well as the town itself, we regularly work in:",
    places: ["Old Town", "Lillington", "Whitnash", "Milverton", "Sydenham", "Cubbington", "Radford Semele", "Campion Hills"],
    featureText: "From the Pump Room end of town out to Heathcote, give us your address and we will tell you when we can get there.",
    guideHeading: "Plumbing in Leamington's Townhouses and Flats",
    guide: [
      "Many of Leamington's Regency and Victorian houses have been divided into flats over the years. The pipework often runs between floors and under shared hallways, so a leak rarely stays in one flat. Finding where it starts matters as much as the repair.",
      "Lillington, Sydenham and Whitnash are mostly post-war and 1970s homes, while Warwick Gates and Heathcote are much newer. We carry parts for all of them, so most jobs are finished on the first visit.",
    ],
    problems: [
      { title: "Leaks between flats", text: "A dripping waste pipe or shower tray upstairs usually shows first as a stain on the ceiling below. We trace it, stop it and repair it." },
      { title: "Stopcocks in odd places", text: "In converted townhouses the stopcock for one flat can be in the cellar or in another flat. If you can't find yours, ring us and we will help you look." },
      { title: "Cold top-floor radiators", text: "In three-storey houses the top floor is usually the first to go cold. Bleeding the system, balancing it and replacing worn valves normally fixes it." },
      { title: "Rented homes", text: "We work for landlords and letting agents and can deal with the tenant directly, then send a note of what we did." },
    ],
    faqs: [
      { question: "Do you work in rented flats in Leamington Spa?", answer: "Yes. We repair plumbing in flats and shared houses and can speak to your landlord or letting agent if you want us to." },
      { question: "Water is coming through my ceiling from the flat above. What should I do?", answer: "Turn off any electrics near the water, catch what you can and try to reach your neighbour. If you can't, ring us and we will help you find the nearest place to turn the water off." },
    ],
  },
  {
    name: "Warwick",
    slug: "warwick",
    photoSearch: "Warwick town centre Warwickshire",
    description:
      "24 hour emergency plumber in Warwick. Leaks, burst pipes, heating and toilet repairs in the town centre, Woodloes Park, Chase Meadow and Warwick Gates.",
    heroIntro:
      "We repair burst pipes, leaks and heating faults in Warwick day and night, from the old streets near the castle to the estates on the edge of town.",
    servicesIntro:
      "Warwick has some of the oldest buildings in the county and some of the newest housing. We work on both.",
    aboutIntro:
      "In older and listed buildings we take care to disturb as little as possible. On the newer estates most calls are about combi boilers, plastic pipework and en-suites.",
    areasIntro: "We work across Warwick and nearby, including:",
    places: ["Town Centre", "Woodloes Park", "Chase Meadow", "Warwick Gates", "Myton", "Hampton Magna", "Bishop's Tachbrook", "Leek Wootton"],
    featureText: "We get to Hampton Magna and Bishop's Tachbrook as often as the town centre. Ring us with your postcode.",
    guideHeading: "Plumbing in Warwick, Old and New",
    guide: [
      "The centre of Warwick is full of listed and timber-framed buildings where pipes have been added and moved many times. Finding a leak there takes patience, and fittings need to suit the older pipework.",
      "Most of the newer homes are on estates such as Chase Meadow, Woodloes Park and Warwick Gates. These use plastic pipe and pressurised hot water, which go wrong in different ways from older systems.",
    ],
    problems: [
      { title: "Leaks in older buildings", text: "Joints under floorboards and behind panelling can leak slowly for months before a stain appears. We find them without lifting more than we need to." },
      { title: "Push-fit joints on new estates", text: "A plastic joint that wasn't pushed fully home when the house was built can start to weep later. We remake it properly." },
      { title: "Toilets that keep running", text: "A worn fill valve or flush seal lets water run day and night. It is usually a single-visit repair with new parts." },
    ],
    faqs: [
      { question: "Can you work on a listed building in Warwick?", answer: "Yes. We keep changes to a minimum and talk you through anything that will be visible before we start. If consent might be needed, we will tell you first." },
      { question: "Do you cover the villages around Warwick?", answer: "Yes, including Hampton Magna, Bishop's Tachbrook and Leek Wootton." },
    ],
  },
  {
    name: "Stratford-upon-Avon",
    slug: "stratford-upon-avon",
    photoSearch: "Stratford-upon-Avon town",
    description:
      "Emergency plumber in Stratford-upon-Avon for homes, guest houses and businesses. Leaks, burst pipes, heating and bathrooms, 24 hours a day.",
    heroIntro:
      "A burst pipe at home or a leaking en-suite in a guest house can't wait until morning. We answer calls from Stratford-upon-Avon at any hour.",
    servicesIntro:
      "Our Stratford customers include homeowners, landlords, guest houses and pubs, in buildings from timber-framed cottages to new homes on the edge of town.",
    aboutIntro:
      "Guest houses and holiday lets depend on working bathrooms and hot water every day. We try to get you running again before your next guests arrive.",
    areasIntro: "We cover Stratford and the villages around it, including:",
    places: ["Old Town", "Shottery", "Tiddington", "Bishopton", "Bridgetown", "Alveston", "Clifford Chambers", "Welford-on-Avon"],
    featureText: "Busy roads in the summer can slow us down, so we will always give you a realistic time on the phone.",
    guideHeading: "Plumbing for Stratford Homes and Guest Houses",
    guide: [
      "Stratford has centuries-old timber-framed buildings, Victorian villas and modern estates side by side. Guest houses often run several en-suites from one hot water cylinder, so one fault can affect every room.",
      "As well as emergencies, we can book bigger repairs into quieter weeks so they don't clash with your bookings. Older cylinders and shower valves are the parts we replace most often here.",
    ],
    problems: [
      { title: "En-suite leaks", text: "Shower valves, trays and waste pipes get heavy use in guest rooms. A leak often shows in the room below first. We repair the cause rather than just resealing." },
      { title: "Running out of hot water", text: "When several bathrooms share one cylinder, a failed thermostat or immersion heater is noticed quickly. We test it and replace the faulty part." },
      { title: "Pipework in period buildings", text: "Old town buildings often have pipes added in stages over many years. We repair them with care for the building." },
    ],
    faqs: [
      { question: "Do you work for guest houses and holiday lets in Stratford?", answer: "Yes. We deal with urgent faults and can arrange other work around your bookings." },
      { question: "Which villages near Stratford do you cover?", answer: "Shottery, Tiddington, Alveston, Clifford Chambers, Welford-on-Avon and others nearby. Ring us with your address." },
    ],
  },
  {
    name: "Rugby",
    slug: "rugby",
    photoSearch: "Rugby Warwickshire town centre",
    description:
      "Emergency plumber in Rugby, 24 hours a day. Burst pipes, leaks, heating and bathroom repairs in Bilton, Hillmorton, Brownsover, Cawston and Houlton.",
    heroIntro:
      "Rugby has grown a lot in recent years and we work right across it, from Victorian terraces near the centre to new homes at Houlton. Ring us day or night.",
    servicesIntro:
      "We take emergency calls and everyday plumbing jobs in every part of Rugby, old and new.",
    aboutIntro:
      "New houses still develop faults. We often find joints that were never quite tight and pressurised cylinders that need attention, as well as normal wear in older homes.",
    areasIntro: "We work all over Rugby and the villages around it, including:",
    places: ["Town Centre", "Bilton", "Hillmorton", "Brownsover", "Cawston", "Houlton", "New Bilton", "Dunchurch"],
    featureText: "Houlton and Cawston have grown quickly. If your street is new, give us the postcode and a nearby road.",
    guideHeading: "Plumbing in Rugby's Older Streets and New Estates",
    guide: [
      "Around the town centre and New Bilton there are plenty of Victorian and early 1900s terraces whose pipework has been patched and extended over the years. Bilton, Hillmorton and Brownsover are mostly later homes with their own common faults.",
      "Houlton and Cawston are new, and most homes there have unvented hot water cylinders, system boilers and plastic pipe. If the hot water stops or something starts dripping, we know these systems well.",
    ],
    problems: [
      { title: "Unvented hot water cylinders", text: "Many newer Rugby homes have a pressurised cylinder in a cupboard. Water dripping from its safety pipe, or no hot water at all, both need someone who works on them regularly." },
      { title: "Leaks in new-build homes", text: "A joint that wasn't fully made when the house was built can start leaking months later. We trace it and remake it." },
      { title: "Old pipework in terraces", text: "Where old and newer pipe have been joined over the years, the joins are the weak point. We replace the damaged length." },
    ],
    faqs: [
      { question: "My new-build home in Houlton has a leak. Can you help?", answer: "Yes. If the house is still under the builder's warranty it is worth telling them as well, but for an urgent leak we can come out, stop it and repair it." },
      { question: "Water is dripping from a pipe on the outside wall. Is that urgent?", answer: "It is often the safety pipe from a hot water cylinder or a tank overflow. It is rarely dangerous, but it means something needs fixing. Ring us and we will advise." },
    ],
  },
  {
    name: "Kenilworth",
    slug: "kenilworth",
    photoSearch: "Kenilworth Warwickshire",
    description:
      "Emergency plumber in Kenilworth, 24 hours. Leaks, burst pipes, heating and bathroom repairs in the town centre, Crackley, Burton Green, Leek Wootton and nearby.",
    heroIntro:
      "Leak, burst pipe or no heating in Kenilworth? We come out day and night, to the older houses near the castle and the family homes across town.",
    servicesIntro:
      "Many Kenilworth homes still have a hot water cylinder and tanks in the loft. We repair, replace and service these systems, and handle emergencies.",
    aboutIntro:
      "A lot of houses here have been extended over the years, so pipework has been added in stages. We work out how your system fits together before we change anything.",
    areasIntro: "We cover Kenilworth and the villages close by, including:",
    places: ["Town Centre", "Abbey Fields", "Crackley", "Knowle Hill", "Burton Green", "Leek Wootton", "Stoneleigh", "Ashow"],
    featureText: "We cover the whole town and the villages towards Coventry and Warwick.",
    guideHeading: "Plumbing in Kenilworth's Family Homes",
    guide: [
      "Much of Kenilworth was built in the middle of the last century, and many of those homes still use a hot water cylinder with cold water tanks in the loft. These systems are reliable but wear in predictable ways, and that is where most of our work here comes from.",
      "Older buildings near the castle and High Street have their own quirks, and extensions often hide pipes under newer floors. We find the fault first, then repair it.",
    ],
    problems: [
      { title: "Loft tanks and overflows", text: "A sticking float valve in a loft tank sends water out of the overflow, or through the ceiling if the overflow is blocked. We replace the valve and check the tank." },
      { title: "Sludge in older heating", text: "Radiators that are cold at the bottom are usually full of sludge. Cleaning the system and adding inhibitor brings the heat back." },
      { title: "Pipes under extensions", text: "Pipes buried under newer floors can be hard to reach. We trace the leak carefully before lifting anything." },
    ],
    faqs: [
      { question: "Water is coming out of an overflow pipe on my house. Why?", answer: "Usually a float valve in the loft tank or a toilet cistern isn't shutting off. It is a quick repair and worth doing before it causes a leak indoors." },
      { question: "Do you cover Burton Green and Leek Wootton?", answer: "Yes, and Stoneleigh, Ashow and the rest of the area around Kenilworth." },
    ],
  },
  {
    name: "Southam",
    slug: "southam",
    photoSearch: "Southam Warwickshire",
    description:
      "24 hour emergency plumber in Southam. Leaks, burst pipes, heating and toilet repairs in Southam, Stockton, Long Itchington, Harbury and nearby villages.",
    heroIntro:
      "When you live in a small town or a village, it helps to have a plumber you can ring at any hour. We cover Southam and the villages around it.",
    servicesIntro:
      "We help households in Southam and nearby villages with emergency call-outs, heating repairs, bathrooms and general plumbing.",
    aboutIntro:
      "If you are in a village some distance away, we will talk you through making things safe on the phone and give you an honest arrival time.",
    areasIntro: "Villages we cover near Southam include:",
    places: ["Southam", "Stockton", "Long Itchington", "Harbury", "Napton-on-the-Hill", "Ladbroke", "Bishop's Itchington", "Fenny Compton"],
    featureText: "We work along the A423 and A425 villages every week.",
    guideHeading: "Plumbing in Southam and Its Villages",
    guide: [
      "Southam is a small market town with cottages, farm conversions and newer estates close together. Country homes often have long supply pipes and outbuildings, so a burst in winter can go unnoticed until the water pressure drops.",
      "Some homes away from the gas network heat with oil and rely on a hot water cylinder, so one fault can leave you without heating or hot water. We don't service oil boilers, but we do repair the plumbing around them.",
    ],
    problems: [
      { title: "Frozen and burst pipes", text: "Pipes in garages, outbuildings and exposed walls freeze first. Lagging them in the autumn prevents most bursts. If one has gone, turn off the water and ring us." },
      { title: "Low water pressure", text: "A drop in pressure can mean a leak on the supply pipe, a half-closed stopcock or a failing valve. We check each in turn." },
      { title: "Cottage pipework", text: "Older cottages often have pipework that has been added to many times. We repair it neatly and suggest sensible improvements." },
    ],
    faqs: [
      { question: "Do you cover villages around Southam?", answer: "Yes, including Stockton, Long Itchington, Harbury, Napton-on-the-Hill and Ladbroke." },
      { question: "How do I stop pipes freezing in my outbuilding?", answer: "Lag any exposed pipes, stop draughts and, if the building isn't used in winter, turn off and drain its supply. We can fit an isolating valve to make that easy." },
    ],
  },
  {
    name: "Shipston-on-Stour",
    slug: "shipston-on-stour",
    photoSearch: "Shipston-on-Stour",
    description:
      "Emergency plumber in Shipston-on-Stour and the south Warwickshire villages, including Tredington, Ilmington, Long Compton and Brailes. Open 24 hours.",
    heroIntro:
      "Many homes around Shipston-on-Stour are old, stone-built and a fair drive from the nearest plumber. We cover the town and its villages day and night.",
    servicesIntro:
      "We repair leaks, heating, hot water and bathrooms in Shipston's period houses and in the cottages and farmhouses around it.",
    aboutIntro:
      "Thick stone walls, solid floors and pipework added piece by piece mean old houses need a careful approach. We look before we cut.",
    areasIntro: "We cover Shipston-on-Stour and south Warwickshire villages, including:",
    places: ["Shipston-on-Stour", "Tredington", "Ilmington", "Long Compton", "Brailes", "Whichford", "Honington", "Barcheston"],
    featureText: "This is our southern edge of Warwickshire, close to Banbury, so we are often nearby.",
    guideHeading: "Plumbing for Period Homes Around Shipston-on-Stour",
    guide: [
      "Shipston-on-Stour and its villages are full of stone cottages, farmhouses and barn conversions. Pipes often run through thick walls and under stone or quarry-tiled floors, so finding a leak takes care.",
      "Out here you may wait a little longer for anyone to arrive, so we always explain on the phone how to make things safe. A few minutes at the stopcock can save a lot of damage.",
    ],
    problems: [
      { title: "Leaks in solid walls and floors", text: "Pipes buried in stone walls or under solid floors can leak out of sight. We locate the leak before opening anything up." },
      { title: "Barn and farm conversions", text: "Conversions often have long pipe runs and complicated heating layouts. We repair and rebalance them so every room warms up." },
      { title: "Hard frosts", text: "Exposed pipes in outbuildings and lofts are at risk in a cold snap. We repair bursts and show you how to protect the pipes next winter." },
    ],
    faqs: [
      { question: "Do you cover villages near Shipston-on-Stour?", answer: "Yes, including Tredington, Ilmington, Long Compton, Brailes, Whichford and Honington." },
      { question: "I can't find the stopcock in my cottage. Where should I look?", answer: "Try under the kitchen sink, in a cupboard under the stairs, or under a floor hatch near the front door. Ring us and we will help you find it." },
    ],
  },
  {
    name: "Nuneaton",
    slug: "nuneaton",
    photoSearch: "Nuneaton town centre",
    description:
      "Emergency plumber in Nuneaton, 24 hours. Burst pipes, leaks, heating and bathroom repairs in Attleborough, Stockingford, Weddington and Galley Common.",
    heroIntro:
      "Leak, burst pipe or no heating in Nuneaton? Ring us at any time and we will get a plumber to you as soon as we can.",
    servicesIntro:
      "We do emergency and everyday plumbing in homes across Nuneaton, from terraces in Chilvers Coton to semis in Weddington and new homes at Camp Hill.",
    aboutIntro:
      "Nuneaton is the largest town in Warwickshire and has every kind of home. We explain what we have found and what we have done before we leave.",
    areasIntro: "We cover all of Nuneaton, including:",
    places: ["Town Centre", "Attleborough", "Stockingford", "Weddington", "Galley Common", "Camp Hill", "Chilvers Coton", "Whitestone"],
    featureText: "We also get asked about Bedworth and Bulkington. Ring us with your address and we will confirm.",
    guideHeading: "Plumbing Across Nuneaton",
    guide: [
      "Nuneaton grew around mining and textiles, so there are many terraced houses and 1930s semis whose pipework has been replaced in parts over the years. Where old pipe meets new is a common place for leaks.",
      "Later estates in Weddington, Whitestone and St Nicolas Park, and the newer homes at Camp Hill, mostly have combi boilers and modern bathrooms. We work on both.",
    ],
    problems: [
      { title: "Mixed old and new pipework", text: "Where sections of old pipe meet newer copper or plastic, the joints can fail. We replace the weak section rather than patch it." },
      { title: "Boiler losing pressure", text: "If your boiler keeps losing pressure, there is often a small leak on the heating. We find it and fix it." },
      { title: "Blocked and leaking wastes", text: "A slow sink or a smell under the bath usually means a blocked or leaking waste pipe. We clear it and reseal it." },
    ],
    faqs: [
      { question: "My boiler keeps losing pressure. Is that a plumbing problem?", answer: "Often, yes. A small leak on a radiator valve or pipe joint lets the pressure drop. We can find the leak. A fault inside the boiler needs a Gas Safe engineer." },
      { question: "Do you cover Bedworth as well?", answer: "Ring us with your address and we will confirm. We cover Nuneaton and the surrounding area." },
    ],
  },
];

export const NORTHAMPTONSHIRE: TownSeed[] = [
  {
    name: "Northampton",
    slug: "northampton",
    photoSearch: "Northampton town centre",
    description:
      "Emergency plumber in Northampton, 24 hours. Burst pipes, leaks, heating and bathroom repairs in Abington, Kingsthorpe, Duston, Weston Favell and Upton.",
    heroIntro:
      "Burst pipe in Abington or no hot water in Upton? We take emergency calls from every part of Northampton, day and night.",
    servicesIntro:
      "Northampton has Victorian terraces, 1970s estates and brand-new homes. We repair and maintain the plumbing in all of them.",
    aboutIntro:
      "We work for homeowners, tenants, landlords and letting agents across the town. You get a clear price before we start and a tidy job when we leave.",
    areasIntro: "We cover all of Northampton, including:",
    places: ["Abington", "Kingsthorpe", "Duston", "Weston Favell", "Far Cotton", "Upton", "Wootton", "Moulton"],
    featureText: "From the town centre out to Moulton and Wootton, we are in Northampton most days.",
    guideHeading: "Emergency and General Plumbing in Northampton",
    guide: [
      "Abington, St James and Semilong have streets of Victorian terraces from the town's shoe-making days. Many still have original pipe runs under the floors, and the outside waste pipes are often the first to block or crack.",
      "The eastern estates built in the 1970s, and newer areas such as Upton and Grange Park, each have their own common faults. Whatever the age of your home, we find the problem and repair it properly.",
    ],
    problems: [
      { title: "Terraced house pipework", text: "Pipes under suspended floors and in rear extensions can leak without being seen. We trace and replace the damaged length." },
      { title: "1970s heating systems", text: "Original pumps, valves and radiators on older estates eventually wear out. We replace the failing parts so the system works properly again." },
      { title: "Limescale", text: "Water across most of Northamptonshire is hard. Scale clogs shower heads, valves and cylinders. We descale or replace the parts." },
      { title: "Rented homes", text: "We work with landlords and agents to fix tenants' problems quickly and report back once the job is done." },
    ],
    faqs: [
      { question: "Which parts of Northampton do you cover?", answer: "All of it, including Abington, Kingsthorpe, Duston, Weston Favell, Far Cotton, Upton, Wootton and Moulton." },
      { question: "Do you work for letting agents in Northampton?", answer: "Yes. We can attend tenanted homes, keep the agent updated and send a note of the work afterwards." },
    ],
  },
  {
    name: "Brackley",
    slug: "brackley",
    photoSearch: "Brackley Northamptonshire",
    description:
      "Emergency plumber in Brackley, 24 hours. Leaks, burst pipes, heating and bathrooms in Brackley, Evenley, Turweston, Croughton and nearby villages.",
    heroIntro:
      "We take emergency calls from Brackley day and night, from the stone buildings around the Market Place to the newer streets on the edge of town.",
    servicesIntro:
      "Brackley has grown quickly, with new estates around its old centre. We repair and maintain plumbing in both, and in the villages nearby.",
    aboutIntro:
      "Brackley is close to the Oxfordshire border, where our team has worked for many years, so we can usually reach you quickly.",
    areasIntro: "We cover Brackley and the villages around it, including:",
    places: ["Brackley", "Evenley", "Turweston", "Croughton", "Hinton-in-the-Hedges", "Syresham", "Westbury", "Farthinghoe"],
    featureText: "We are on the Banbury side of Brackley most days, so call-outs here are often quick.",
    guideHeading: "Plumbing in Brackley",
    guide: [
      "The centre of Brackley has stone houses and shops with older plumbing, while the estates around the town are mostly homes built in the last twenty years with pressurised hot water systems.",
      "So our work here ranges from leaking old pipework to faulty pressure valves on unvented cylinders, along with the usual taps, toilets and showers. Being near the border, we also cover villages on the Oxfordshire side.",
    ],
    problems: [
      { title: "Pressure problems in newer homes", text: "Pressure-reducing valves and expansion vessels on modern cylinders need attention from time to time. A dripping discharge pipe is the usual sign." },
      { title: "Stone houses in the centre", text: "Older pipes in thick-walled buildings can be awkward to reach. We repair them neatly and carefully." },
      { title: "Limescale", text: "Hard water leaves scale in taps, showers and toilet valves, which causes drips and slow flow. We clean or replace the parts." },
    ],
    faqs: [
      { question: "Do you cover villages near Brackley?", answer: "Yes, including Evenley, Turweston, Croughton, Syresham and Westbury." },
      { question: "Can you also come to homes over the border in Oxfordshire?", answer: "Yes, we work on both sides of the border. Just tell us where you are." },
    ],
  },
  {
    name: "Daventry",
    slug: "daventry",
    photoSearch: "Daventry Northamptonshire",
    description:
      "Emergency plumber in Daventry, 24 hours. Burst pipes, leaks, heating and bathroom repairs in Southbrook, Grange, Middlemore, Badby, Braunston and nearby.",
    heroIntro:
      "Water where it shouldn't be, or no heating? We cover Daventry and the villages around it, day and night.",
    servicesIntro:
      "We repair heating, hot water, leaks and bathroom plumbing on Daventry's estates and in the surrounding villages.",
    aboutIntro:
      "Much of Daventry was built in the 1960s and 70s, and many homes still have parts of their original systems. We know where they tend to fail and carry the parts to fix them.",
    areasIntro: "We cover Daventry and the area around it, including:",
    places: ["Town Centre", "Southbrook", "Grange", "Middlemore", "Ashby Fields", "Badby", "Braunston", "Staverton"],
    featureText: "We regularly work out at Braunston and Badby as well as in the town.",
    guideHeading: "Plumbing in Daventry",
    guide: [
      "Daventry grew quickly in the 1960s and 70s, and estates such as Southbrook and Grange are full of homes from that time. Their original cylinders, pumps and valves are now well past their best.",
      "Middlemore and the newer developments have combi boilers and modern bathrooms, while the villages have a mix of cottages, farmhouses and barn conversions with their own quirks.",
    ],
    problems: [
      { title: "Old hot water cylinders", text: "Older copper cylinders can start to weep at their joints. We can repair the fittings or replace the cylinder." },
      { title: "Noisy or cold heating", text: "Gurgling pipes and cold radiators usually mean air or sludge in the system. We bleed, flush and rebalance it." },
      { title: "Leaking showers", text: "Worn seals around shower trays let water into floors and ceilings. We reseal or replace the tray and waste." },
    ],
    faqs: [
      { question: "Do you cover villages near Daventry?", answer: "Yes, including Badby, Braunston, Staverton, Norton and Welton." },
      { question: "My radiators are cold at the bottom. What does that mean?", answer: "Usually sludge has built up inside them. Cleaning the system and adding inhibitor normally brings the heat back." },
    ],
  },
  {
    name: "Towcester",
    slug: "towcester",
    photoSearch: "Towcester Watling Street",
    description:
      "Emergency plumber in Towcester, 24 hours. Leaks, burst pipes, heating and bathrooms in Towcester, Greens Norton, Tiffield, Paulerspury, Blisworth and Silverstone.",
    heroIntro:
      "From the high street on Watling Street to the new homes and villages around it, we take emergency calls in Towcester at any hour.",
    servicesIntro:
      "We do urgent and everyday plumbing in Towcester's older buildings, its newer estates and the villages of south Northamptonshire.",
    aboutIntro:
      "Towcester has one of the oldest centres in the county and a lot of new housing. We are used to both, and we explain what we have found before starting work.",
    areasIntro: "We cover Towcester and the villages nearby, including:",
    places: ["Towcester", "Greens Norton", "Tiffield", "Paulerspury", "Blisworth", "Silverstone", "Shutlanger", "Roade"],
    featureText: "On race weekends the roads near Silverstone get busy. We will warn you if that affects our arrival time.",
    guideHeading: "Plumbing in Towcester and South Northamptonshire",
    guide: [
      "Towcester's centre has listed buildings along Watling Street whose plumbing has been altered many times. The new estates on the edge of town are much more modern, with pressurised hot water and plastic pipework.",
      "The villages around it range from stone cottages to new family homes. We know the usual faults in all of them and keep the common parts on the van.",
    ],
    problems: [
      { title: "High street buildings", text: "Shops and homes in older buildings often have awkward pipe runs. We trace leaks carefully and keep disruption down." },
      { title: "Modern cylinder faults", text: "No hot water, or a dripping discharge pipe, in a newer home usually means a valve or thermostat on the cylinder needs replacing." },
      { title: "Outside taps in winter", text: "Outside taps without an isolating valve can split in a frost. We fit one so you can drain the tap each winter." },
    ],
    faqs: [
      { question: "Do you cover Silverstone and Blisworth?", answer: "Yes, and Greens Norton, Tiffield, Paulerspury and the other villages around Towcester." },
      { question: "My outside tap split in the frost. What should I do?", answer: "Turn off the stopcock or the tap's own valve straight away, then ring us. We will replace the tap and fit a valve so you can drain it next winter." },
    ],
  },
  {
    name: "Wellingborough",
    slug: "wellingborough",
    photoSearch: "Wellingborough town centre",
    description:
      "Emergency plumber in Wellingborough, 24 hours. Burst pipes, leaks, heating and bathroom repairs in Redwell, Croyland, Stanton Cross, Finedon and Earls Barton.",
    heroIntro:
      "Leaking pipe, overflowing toilet or no heating in Wellingborough? Ring us at any time and we will send a plumber out.",
    servicesIntro:
      "We repair leaks, heating, toilets, taps and showers across Wellingborough, from Victorian terraces near the centre to new homes at Stanton Cross.",
    aboutIntro:
      "When you ring, you speak to a plumber. You get honest advice and a price before any work starts.",
    areasIntro: "We cover Wellingborough and the area around it, including:",
    places: ["Town Centre", "Redwell", "Croyland", "Queensway", "Hemmingwell", "Stanton Cross", "Finedon", "Earls Barton"],
    featureText: "Stanton Cross is still growing. If your road is new, a nearby street name helps us find you.",
    guideHeading: "Plumbing Across Wellingborough",
    guide: [
      "The centre of Wellingborough is surrounded by Victorian and Edwardian terraces, many with pipework extended in several stages. Further out, Redwell, Queensway and Hemmingwell are mostly post-war estates, and Stanton Cross is brand new.",
      "That gives us a wide mix of work, from old joints failing under floors to fittings working loose in new homes. We also see plenty of limescale, because the water here is hard.",
    ],
    problems: [
      { title: "Leaks under floorboards", text: "In older terraces a pipe under the floor can leak for a long time before anyone notices. Damp patches or a water meter that keeps turning are the clues." },
      { title: "Toilets that won't stop filling", text: "Scale and wear stop fill valves from shutting off. We replace the valve and check the overflow." },
      { title: "Snagging in new homes", text: "We fix leaking joints and loose fittings in new homes when you need them fixed straight away." },
    ],
    faqs: [
      { question: "How can I tell if I have a hidden leak?", answer: "Turn off every tap and appliance, then look at your water meter. If it is still moving, water is escaping somewhere. Ring us and we will trace it." },
      { question: "Do you cover Finedon, Earls Barton and Irchester?", answer: "Yes, as well as Wellingborough itself." },
    ],
  },
  {
    name: "Kettering",
    slug: "kettering",
    photoSearch: "Kettering town centre",
    description:
      "Emergency plumber in Kettering, 24 hours. Leaks, burst pipes, heating and bathrooms in Barton Seagrave, Ise Lodge, Hanwood Park, Burton Latimer and Rothwell.",
    heroIntro:
      "We take emergency calls in Kettering day and night, from the terraces near the centre to the new homes at Hanwood Park.",
    servicesIntro:
      "We do emergency call-outs, heating, hot water and bathroom plumbing in Kettering and the nearby towns of Burton Latimer, Rothwell and Desborough.",
    aboutIntro:
      "We aim to fix the problem properly the first time, tell you what caused it, and leave the place clean.",
    areasIntro: "We cover Kettering and the area around it, including:",
    places: ["Town Centre", "Barton Seagrave", "Ise Lodge", "Hanwood Park", "Burton Latimer", "Rothwell", "Desborough", "Geddington"],
    featureText: "Rothwell and Desborough are part of our regular Kettering round.",
    guideHeading: "Plumbing in Kettering and Nearby Towns",
    guide: [
      "Kettering's older streets are lined with Victorian terraces, many with bathrooms added at the back long after they were built. The long pipe runs to those bathrooms are a common cause of low pressure and leaks.",
      "Barton Seagrave and Ise Lodge are mostly later family homes, and Hanwood Park is one of the newest developments in the area. We also cover Burton Latimer, Rothwell and Desborough.",
    ],
    problems: [
      { title: "Bathrooms in rear extensions", text: "Bathrooms added to the back of terraces often have weak flow and leaking joints along long pipe runs. We repair and improve them." },
      { title: "Weak showers", text: "Scaled-up shower heads and failing mixer valves are common with hard water. We clean or replace them." },
      { title: "Heating faults", text: "Sticking valves, failed pumps and cold radiators are repairs we carry out every week." },
    ],
    faqs: [
      { question: "Do you cover Burton Latimer, Rothwell and Desborough?", answer: "Yes, as well as Kettering, Barton Seagrave and Geddington." },
      { question: "Why is my shower so weak?", answer: "Often it is limescale in the shower head or valve, or low pressure from the supply. We test it and tell you which before suggesting a fix." },
    ],
  },
  {
    name: "Corby",
    slug: "corby",
    photoSearch: "Corby Northamptonshire",
    description:
      "Emergency plumber in Corby, 24 hours. Burst pipes, leaks, heating and bathroom repairs in Corby, Weldon, Great Oakley, Priors Hall Park and Cottingham.",
    heroIntro:
      "Burst pipe, leak or no heating in Corby? We are available day and night across the town and the villages nearby.",
    servicesIntro:
      "Corby has grown from a steel town into one of the fastest-growing towns in the county. We repair plumbing in its post-war homes and its newest estates.",
    aboutIntro:
      "You get a quick response, a straight explanation of the problem and a fair price.",
    areasIntro: "We cover Corby and the area around it, including:",
    places: ["Town Centre", "Weldon", "Great Oakley", "Priors Hall Park", "Oakley Vale", "Cottingham", "Gretton", "Stanion"],
    featureText: "Priors Hall Park and Weldon Park are among our busiest areas in Corby.",
    guideHeading: "Plumbing in Corby",
    guide: [
      "Much of Corby was built quickly after the war for steelworkers and their families. Many of those homes now have a mix of original and replacement pipework, and the heating has often been altered more than once.",
      "Oakley Vale, Priors Hall Park and Weldon Park are far more modern. We work on the older systems and the newer ones every week.",
    ],
    problems: [
      { title: "Heating altered over the years", text: "When different people have changed a system over the years, some rooms end up too hot and others cold. We sort out the layout and rebalance it." },
      { title: "Leaks on new estates", text: "Fittings in new homes can loosen as the house settles. We trace and fix them." },
      { title: "Blocked sinks and baths", text: "Blocked sinks, baths and toilets are common calls. We clear them and check for anything causing it." },
    ],
    faqs: [
      { question: "Do you cover Weldon, Great Oakley and Cottingham?", answer: "Yes, and Gretton, Stanion and the rest of the area around Corby." },
      { question: "Some of my rooms are always cold. Can you help?", answer: "Usually, yes. Balancing the radiators, replacing sticking valves and clearing air or sludge normally gets every room warm." },
    ],
  },
];
