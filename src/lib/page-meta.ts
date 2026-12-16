import type { Metadata } from "next";
import { SITE_URL } from "./defaults";
import type { PageContent } from "./types";

/** True on preview/test addresses, so they never appear in Google. */
export function isNoIndexEnv(): boolean {
  return process.env.NOINDEX === "1";
}

export function pageMetadata(path: string, content: PageContent, brandName: string): Metadata {
  const share = content.seo.shareImage.url || content.hero.image.url;
  const title = content.seo.title || `${content.name} | ${brandName}`;
  const description = content.seo.description || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: brandName,
      locale: "en_GB",
      ...(share ? { images: [{ url: share.startsWith("/") ? `${SITE_URL}${share}` : share }] } : {}),
    },
    ...(isNoIndexEnv() ? { robots: { index: false, follow: false } } : {}),
  };
}
