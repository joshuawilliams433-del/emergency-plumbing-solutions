import { SITE_URL } from "../../lib/defaults";
import type { SiteSettings } from "../../lib/types";
import type { RenderInput } from "./RenderPage";

/*
 * Structured data for search engines:
 * - "Plumber" (a LocalBusiness type) with phone numbers, 24/7 hours,
 *   services and the places this page covers.
 * - "BreadcrumbList" on county and town pages (Home › County › Town).
 */
export default function Schema({
  page,
  settings,
  countyName,
}: {
  page: RenderInput;
  settings: SiteSettings;
  countyName: string;
}) {
  const url = `${SITE_URL}${page.path === "/" ? "" : page.path}`;
  const region = page.kind === "home" ? "" : countyName || page.content.name;
  const places =
    page.kind === "town"
      ? [page.content.name, ...page.content.areas.places.filter((place) => !/centre|town$/i.test(place))]
      : page.content.areas.places;
  const logo = settings.logo.url || settings.logoWide.url;

  const business = {
    "@context": "https://schema.org",
    "@type": "Plumber",
    "@id": `${SITE_URL}/#business`,
    name: settings.brandName,
    url,
    ...(logo ? { logo, image: logo } : {}),
    description: page.content.seo.description || settings.schemaDescription,
    telephone: settings.phones[0] ? `+44${settings.phones[0].number.replace(/\D/g, "").replace(/^0/, "")}` : undefined,
    contactPoint: settings.phones.map((phone, index) => ({
      "@type": "ContactPoint",
      telephone: `+44${phone.number.replace(/\D/g, "").replace(/^0/, "")}`,
      contactType: index === 0 ? "emergency" : "customer service",
      areaServed: "GB",
      availableLanguage: "English",
    })),
    address: {
      "@type": "PostalAddress",
      ...(region ? { addressRegion: region } : {}),
      addressCountry: "GB",
    },
    areaServed: [...new Set(places.filter(Boolean))].map((place) => ({
      "@type": "Place",
      name: region && place !== region ? `${place}, ${region}` : place,
    })),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
    makesOffer: page.content.services.cards.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: page.kind === "home" ? service.title : `${service.title} in ${page.content.name}`,
      },
    })),
  };

  const crumbs =
    page.kind === "home"
      ? null
      : {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            ...(page.kind === "town"
              ? [{ "@type": "ListItem", position: 2, name: countyName, item: `${SITE_URL}/${page.county}` }]
              : []),
            {
              "@type": "ListItem",
              position: page.kind === "town" ? 3 : 2,
              name: page.content.name,
              item: url,
            },
          ],
        };

  const json = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={json(business)} />
      {crumbs && <script type="application/ld+json" dangerouslySetInnerHTML={json(crumbs)} />}
    </>
  );
}
