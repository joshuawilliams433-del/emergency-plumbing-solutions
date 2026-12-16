import { FileText, Images, Inbox, Settings, Wrench } from "lucide-react";

/* Section tabs: a segmented control on computers, a bottom tab bar on phones. */
export default function EpsTabs({ current, unread = 0 }: { current: "pages" | "photos" | "jobs" | "enquiries" | "settings"; unread?: number }) {
  const tabs = [
    { id: "pages", label: "Pages", href: "/admin/eps", Icon: FileText },
    { id: "photos", label: "Photos", href: "/admin/eps/photos", Icon: Images },
    { id: "jobs", label: "Recent Work", href: "/admin/eps/jobs", Icon: Wrench },
    { id: "enquiries", label: "Enquiries", href: "/admin/eps/enquiries", Icon: Inbox },
    { id: "settings", label: "Settings", href: "/admin/eps/settings", Icon: Settings },
  ] as const;
  return (
    <nav className="a-tabs" aria-label="Website sections">
      {tabs.map(({ id, label, href, Icon }) => (
        <a key={id} href={href} className={current === id ? "on" : ""} aria-current={current === id ? "page" : undefined}>
          <span className="a-tab-icon">
            <Icon size={21} aria-hidden="true" />
            {id === "enquiries" && unread > 0 && <i>{unread}</i>}
          </span>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
