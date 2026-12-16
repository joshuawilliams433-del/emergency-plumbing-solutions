"use client";

import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { sendEnquiry, type ContactResult } from "../../app/contact-action";
import { track } from "./Analytics";
import styles from "./contact.module.css";

export default function ContactForm({
  page,
  heading = "Request a Call Back",
  intro = "Not an emergency? Send us the details and we'll get back to you.",
  tone = "light",
}: {
  page: string;
  heading?: string;
  intro?: string;
  tone?: "light" | "dark";
}) {
  const [result, action, pending] = useActionState<ContactResult, FormData>(sendEnquiry, null);
  const [started, setStarted] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- set once after the page loads
    setStarted(Date.now());
  }, []);

  useEffect(() => {
    if (result?.ok) track("generate_lead", { form: "contact", page_location: page });
  }, [result, page]);

  if (result?.ok) {
    return (
      <div className={`${styles.form} ${styles[tone]}`} role="status">
        <CheckCircle2 className={styles.doneIcon} size={42} aria-hidden="true" />
        <h3 className={styles.heading}>Thanks, we&apos;ve got your message</h3>
        <p className={styles.intro}>
          We&apos;ll be in touch as soon as we can. If it&apos;s urgent, please call us now.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={`${styles.form} ${styles[tone]}`} id="enquiry-form">
      <h3 className={styles.heading}>{heading}</h3>
      <p className={styles.intro}>{intro}</p>
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="started" value={started || ""} />
      <div className={styles.trap} aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className={styles.row}>
        <label>
          <span>Name</span>
          <input name="name" required autoComplete="name" maxLength={80} />
        </label>
        <label>
          <span>Phone</span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} />
        </label>
      </div>
      <div className={styles.row}>
        <label>
          <span>Email <em>(optional)</em></span>
          <input name="email" type="email" autoComplete="email" maxLength={120} />
        </label>
        <label>
          <span>Postcode</span>
          <input name="postcode" autoComplete="postal-code" maxLength={12} />
        </label>
      </div>
      <label>
        <span>What&apos;s the problem?</span>
        <textarea name="message" required rows={3} maxLength={2000} />
      </label>
      {result && !result.ok && (
        <p className={styles.error} role="alert">
          {result.error}
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={pending}>
        <Send size={18} aria-hidden="true" />
        {pending ? "Sending…" : "Send message"}
      </button>
      <p className={styles.small}>
        We only use your details to reply. See our <a href="/privacy">privacy notice</a>.
      </p>
    </form>
  );
}
