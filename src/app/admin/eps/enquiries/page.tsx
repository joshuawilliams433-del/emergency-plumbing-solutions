import EnquiriesList from "../../../../components/admin/EnquiriesList";
import EpsTabs from "../../../../components/admin/EpsTabs";
import SignOut from "../../../../components/admin/SignOut";
import { TopBar } from "../../../../components/admin/ui";
import { listEnquiries } from "../../../../lib/content";
import { guard } from "../../guard";

export default async function EpsEnquiries() {
  await guard();
  const enquiries = await listEnquiries();
  return (
    <>
      <TopBar title="Enquiries" site="Emergency Plumbing Solutions" back="/admin" backLabel="Sites" right={<SignOut />} />
      <main className="a-wrap has-tabs">
        <EpsTabs current="enquiries" unread={enquiries.filter((e) => !e.read).length} />
        <EnquiriesList enquiries={enquiries} emailReady={Boolean(process.env.RESEND_API_KEY)} />
      </main>
    </>
  );
}
