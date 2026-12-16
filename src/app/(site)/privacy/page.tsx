import type { Metadata } from "next";
import Footer from "../../../components/site/Footer";
import HomeHeader from "../../../components/site/HomeHeader";
import { fullNav, getLivePages, getSettings } from "../../../lib/content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Privacy Notice" },
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default async function PrivacyPage() {
  const [pages, settings] = await Promise.all([getLivePages(), getSettings()]);
  const nav = fullNav(pages, settings);
  return (
    <>
      <HomeHeader settings={settings} nav={nav} current="other" />
      <main className="epsTextPage">
        <h1>Privacy Notice</h1>
        <p>
          <strong>{settings.brandName}</strong>
        </p>
        {settings.privacy.split(/\n\s*\n/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          Contact: <a href={`mailto:${settings.enquiryEmail}`}>{settings.enquiryEmail}</a>
        </p>
      </main>
      <Footer settings={settings} nav={nav} />
    </>
  );
}
