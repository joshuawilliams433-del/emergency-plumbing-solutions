import type { Metadata, Viewport } from "next";
import { getSettings } from "../lib/content";
import { SITE_URL } from "../lib/defaults";
import "./site.css";
import "./site-extra.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const code = settings.analytics.searchConsoleCode.trim();
  return {
    metadataBase: new URL(SITE_URL),
    title: settings.brandName,
    applicationName: settings.brandName,
    // Google Search Console: paste the code from the "HTML tag" method in Settings.
    ...(code ? { verification: { google: code.replace(/^.*content="([^"]+)".*$/, "$1") } } : {}),
    icons: settings.logo.url ? { icon: settings.logo.urlSmall || settings.logo.url } : undefined,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#062e64",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
