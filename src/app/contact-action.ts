"use server";

import { headers } from "next/headers";
import { addEnquiry, markEmailed, readSettings } from "../lib/content";

export type ContactResult = { ok: true } | { ok: false; error: string } | null;

const recent = new Map<string, number[]>();

function clean(value: FormDataEntryValue | null, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/**
 * Saves the enquiry (it always appears in the admin panel's Enquiries list)
 * and emails it when email sending is set up (RESEND_API_KEY).
 */
export async function sendEnquiry(_prev: ContactResult, form: FormData): Promise<ContactResult> {
  // Bots fill in the hidden field, or submit instantly.
  if (clean(form.get("company"), 100)) return { ok: true };
  const started = Number(form.get("started") || 0);
  if (started && Date.now() - started < 2500) return { ok: true };

  const name = clean(form.get("name"), 80);
  const phone = clean(form.get("phone"), 30);
  const email = clean(form.get("email"), 120);
  const postcode = clean(form.get("postcode"), 12).toUpperCase();
  const message = typeof form.get("message") === "string"
    ? String(form.get("message")).replace(/\r\n/g, "\n").trim().slice(0, 2000)
    : "";
  const page = clean(form.get("page"), 200);

  if (!name) return { ok: false, error: "Please tell us your name." };
  if (!phone && !email) return { ok: false, error: "Please give us a phone number or email so we can reply." };
  if (phone && phone.replace(/\D/g, "").length < 10) return { ok: false, error: "That phone number looks too short." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email address doesn't look right." };
  if (message.length < 5) return { ok: false, error: "Please tell us briefly what the problem is." };

  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((time) => now - time < 60 * 60 * 1000);
  if (times.length >= 5) {
    return { ok: false, error: "We've already received several messages from you. Please call us instead." };
  }
  recent.set(ip, [...times, now]);

  let id: number;
  try {
    id = await addEnquiry({ name, phone, email, postcode, message, page });
  } catch (error) {
    console.error("Saving enquiry failed:", error);
    return { ok: false, error: "Sorry, your message couldn't be sent. Please call us instead." };
  }

  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const settings = await readSettings();
      const to = settings.enquiryEmail;
      const from = process.env.EMAIL_FROM || `Website <website@${new URL(process.env.SITE_URL || "https://emergencyplumbingsolutions.uk").hostname}>`;
      const rows: [string, string][] = [
        ["Name", name],
        ["Phone", phone],
        ["Email", email],
        ["Postcode", postcode],
        ["Page", page],
      ];
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email || undefined,
          subject: `New website enquiry from ${name}${postcode ? ` (${postcode})` : ""}`,
          html: `<h2>New website enquiry</h2><table>${rows
            .filter(([, value]) => value)
            .map(([label, value]) => `<tr><td><b>${label}</b></td><td>${escapeHtml(value)}</td></tr>`)
            .join("")}</table><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
        }),
      });
      if (response.ok) await markEmailed(id);
      else console.error("Enquiry email failed:", response.status, await response.text());
    } catch (error) {
      console.error("Enquiry email failed:", error);
    }
  }

  return { ok: true };
}
