import EpsTabs from "../../../../components/admin/EpsTabs";
import PhotosOverview, { type PagePhotos } from "../../../../components/admin/PhotosOverview";
import SignOut from "../../../../components/admin/SignOut";
import { TopBar } from "../../../../components/admin/ui";
import { listEnquiries, listPages, readSettings } from "../../../../lib/content";
import { SERVICE_NAMES } from "../../../../lib/defaults";
import { imageStorageReady } from "../../../../lib/images";
import { isWikimediaUrl } from "../../../../lib/seed-photos";
import { guard } from "../../guard";

export default async function EpsPhotos() {
  await guard();
  const [pages, settings, enquiries] = await Promise.all([listPages(), readSettings(), listEnquiries()]);
  const counties = Object.fromEntries(pages.filter((p) => p.kind === "county").map((p) => [p.county, p.draft.name]));

  const sitewide: PagePhotos = {
    id: "settings",
    name: "Logo and shared photos (Settings)",
    group: "Used on every page",
    href: "/admin/eps/settings",
    hasHero: true,
    slots: [
      { field: "logo", label: "Logo", url: settings.logo.urlSmall || settings.logo.url },
      ...SERVICE_NAMES.map((name, i) => ({
        field: `service-${i}`,
        label: name,
        url: settings.defaultImages.services[i]?.urlSmall || settings.defaultImages.services[i]?.url || "",
      })),
      { field: "van", label: "Van / team photo", url: settings.defaultImages.about.urlSmall || settings.defaultImages.about.url },
    ],
  };

  const list: PagePhotos[] = pages.map((page) => {
    const c = page.draft;
    const small = (img: { url: string; urlSmall?: string }) => img.urlSmall || img.url;
    return {
      id: page.id,
      name: page.kind === "county" ? `${c.name} (county page)` : c.name,
      group: page.kind === "home" ? "Homepage" : counties[page.county] ?? "Other",
      href: `/admin/eps/page/${page.id}`,
      hasHero: !!c.hero.image.url,
      heroExternal: isWikimediaUrl(c.hero.image.url),
      slots: [
        { field: "hero.image", label: "Background", url: small(c.hero.image) },
        ...c.services.cards.map((card, i) => ({
          field: `services.cards.${i}.image`,
          label: card.title || `Service ${i + 1}`,
          url: small(card.image),
          fallback: !!settings.defaultImages.services[i]?.url,
        })),
        { field: "about.image", label: "Why choose us", url: small(c.about.image), fallback: !!settings.defaultImages.about.url },
        { field: "areas.featureImage", label: page.kind === "town" ? "Area photo" : "Areas band", url: small(c.areas.featureImage) },
        { field: "seo.shareImage", label: "Sharing photo", url: small(c.seo.shareImage) },
      ],
    };
  });

  return (
    <>
      <TopBar title="Photos" site="Emergency Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap has-tabs">
        <EpsTabs current="photos" unread={enquiries.filter((e) => !e.read).length} />
        <PhotosOverview pages={[sitewide, ...list]} ready={imageStorageReady()} />
      </main>
    </>
  );
}
