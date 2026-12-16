"use client";

import { useEffect, useState } from "react";

/*
 * Google Analytics 4 with a simple cookie choice.
 *
 * - Nothing from Google loads until the visitor presses "Accept".
 * - Clicks on any phone number (tel: link) send "phone_call_click".
 * - Clicks on WhatsApp links send "whatsapp_click".
 * - Sent contact forms send "generate_lead" (see ContactForm).
 * Mark these as key events in Google Analytics to count them as enquiries.
 */

const CHOICE_KEY = "eps-cookie-choice";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function readChoice(): string | null {
  try {
    return window.localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
}

function saveChoice(value: "yes" | "no") {
  try {
    window.localStorage.setItem(CHOICE_KEY, value);
  } catch {
    /* private browsing: the choice lasts for this visit only */
  }
}

let loaded = false;

function loadGa(id: string) {
  if (loaded || !id) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/** Sends an event if analytics is switched on and accepted. */
export function track(event: string, params: Record<string, unknown> = {}) {
  window.gtag?.("event", event, { page_path: window.location.pathname, ...params });
}

export default function Analytics({ gaId }: { gaId: string }) {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (!gaId) return;
    const choice = readChoice();
    if (choice === "yes") loadGa(gaId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved choice is only readable in the browser
    else if (choice !== "no") setAsk(true);

    function onReopen() {
      setAsk(true);
    }
    window.addEventListener("eps-cookie-settings", onReopen);
    return () => window.removeEventListener("eps-cookie-settings", onReopen);
  }, [gaId]);

  // Phone and WhatsApp click tracking, for every link on the page.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) {
        track("phone_call_click", { phone_number: href.slice(4), link_text: link.textContent?.trim().slice(0, 60) });
      } else if (href.includes("wa.me/")) {
        track("whatsapp_click", { link_text: link.textContent?.trim().slice(0, 60) });
      }
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!gaId || !ask) return null;

  return (
    <div className="cookieBar" role="dialog" aria-label="Cookie choice">
      <p>
        We&apos;d like to use analytics cookies to see how visitors use this site. They&apos;re only
        set if you accept. <a href="/privacy">Privacy notice</a>
      </p>
      <div>
        <button
          type="button"
          className="cookieNo"
          onClick={() => {
            saveChoice("no");
            setAsk(false);
          }}
        >
          No thanks
        </button>
        <button
          type="button"
          className="cookieYes"
          onClick={() => {
            saveChoice("yes");
            loadGa(gaId);
            setAsk(false);
          }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsLink() {
  return (
    <button
      type="button"
      className="footerLinkButton"
      onClick={() => window.dispatchEvent(new Event("eps-cookie-settings"))}
    >
      Cookie settings
    </button>
  );
}
