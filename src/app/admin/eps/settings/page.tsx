import EpsTabs from "../../../../components/admin/EpsTabs";
import SettingsForm from "../../../../components/admin/SettingsForm";
import SignOut from "../../../../components/admin/SignOut";
import { TopBar } from "../../../../components/admin/ui";
import { listEnquiries, readSettings } from "../../../../lib/content";
import { SITE_URL } from "../../../../lib/defaults";
import { guard } from "../../guard";

export default async function EpsSettings() {
  await guard();
  const [settings, enquiries] = await Promise.all([readSettings(), listEnquiries()]);
  return (
    <>
      <TopBar title="Settings" site="Emergency Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap has-tabs">
        <EpsTabs current="settings" unread={enquiries.filter((e) => !e.read).length} />
        <SettingsForm initial={settings} siteUrl={SITE_URL} />
      </main>
    </>
  );
}
