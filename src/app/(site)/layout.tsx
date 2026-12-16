import Analytics from "../../components/site/Analytics";
import CallModal from "../../components/site/CallModal";
import { getSettings } from "../../lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      {children}
      <CallModal brandName={settings.brandName} phones={settings.phones} tagline={settings.tagline} />
      <Analytics gaId={settings.analytics.ga4Id.trim()} />
    </>
  );
}
