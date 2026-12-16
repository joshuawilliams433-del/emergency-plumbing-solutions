"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Mail, MailCheck, MessageSquare, Phone, Trash2 } from "lucide-react";
import { enquiryAction } from "../../app/admin/actions";
import type { Enquiry } from "../../lib/types";
import { Empty } from "./ui";

export default function EnquiriesList({ enquiries, emailReady }: { enquiries: Enquiry[]; emailReady: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const act = (id: number, change: "read" | "unread" | "delete") =>
    start(async () => {
      await enquiryAction(id, change);
      router.refresh();
    });

  return (
    <div className={`a-enquiries${pending ? " busy" : ""}`}>
      {!emailReady && (
        <p className="a-banner">
          Email sending isn&apos;t switched on yet, so new enquiries are only shown here. Once the domain and
          email are set up they&apos;ll be emailed as well.
        </p>
      )}
      {enquiries.length === 0 ? (
        <Empty title="No enquiries yet">
          <p>Messages sent through the website&apos;s contact forms will appear here.</p>
        </Empty>
      ) : (
        <ul className="a-enq-list">
          {enquiries.map((item) => (
            <li key={item.id} className={`a-enq${item.read ? "" : " unread"}`}>
              <div className="a-enq-top">
                <b>{item.name}</b>
                <time dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </time>
              </div>
              <p className="a-enq-msg">{item.message}</p>
              <p className="a-enq-meta">
                {item.postcode && <span>{item.postcode}</span>}
                <span>from {item.page || "website"}</span>
                {item.emailed && <span>emailed</span>}
              </p>
              <div className="a-enq-actions">
                {item.phone && (
                  <a className="a-btn primary" href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>
                    <Phone size={15} aria-hidden="true" /> Call {item.phone}
                  </a>
                )}
                {item.phone && (
                  <a className="a-btn" href={`sms:${item.phone.replace(/[^\d+]/g, "")}`}>
                    <MessageSquare size={15} aria-hidden="true" /> Text
                  </a>
                )}
                {item.email && (
                  <a className="a-btn" href={`mailto:${item.email}`}>
                    <Mail size={15} aria-hidden="true" /> Email
                  </a>
                )}
                <button type="button" className="a-btn" onClick={() => act(item.id, item.read ? "unread" : "read")}>
                  <MailCheck size={15} aria-hidden="true" /> {item.read ? "Mark new" : "Mark done"}
                </button>
                <button
                  type="button"
                  className="a-icon-btn danger"
                  aria-label="Delete enquiry"
                  onClick={() => window.confirm("Delete this enquiry?") && act(item.id, "delete")}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
