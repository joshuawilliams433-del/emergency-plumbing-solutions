"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronRight, Clock3, MapPin, MessageCircle, Phone, X } from "lucide-react";
import type { NavCounty, SiteSettings } from "../../lib/types";
import { telHref, whatsappHref } from "../../lib/site";
import Brand from "./Brand";
import styles from "./HomeHeader.module.css";

/*
 * Header used on the homepage, county pages and Recent Work.
 * Same design as the Oxfordshire homepage header. The Areas menu is built
 * from the published county and town pages, so new pages appear here
 * automatically.
 */
export default function HomeHeader({
  settings,
  nav,
  current,
  preview = false,
}: {
  settings: SiteSettings;
  nav: NavCounty[];
  /** "page" = section links point at this page; "other" = at the homepage. */
  current: "page" | "other";
  preview?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- set once after the page loads
    setMounted(true);
  }, []);

  function place() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ top: rect.bottom + 5, left: Math.max(8, Math.min(rect.left, window.innerWidth - 300)) });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || dropdownRef.current?.contains(target)) return;
      setOpen(false);
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  const section = (id: string) => (current === "page" ? `#${id}` : `/#${id}`);
  const first = settings.phones[0];
  const wa = whatsappHref(settings.whatsappNumber, settings.whatsappMessage);
  const wide = settings.logoWide.url ? settings.logoWide : settings.logo;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <a className={styles.brand} href="/" aria-label={`${settings.brandName} homepage`}>
            <Brand logo={wide} brandName={settings.brandName} className={styles.brandWordmark} preview={preview} />
          </a>
          <div className={styles.navyPanel}>
            <div className={styles.emergencyInfo}>
              <Clock3 aria-hidden="true" />
              <div className={styles.emergencyText}>
                <strong>24/7</strong>
                <span>EMERGENCY PLUMBING</span>
                <small>{settings.tagline}</small>
              </div>
            </div>
            <div className={styles.contactButtons}>
              {first && (
                <a className={styles.callNow} href={telHref(first.number)} aria-label={`Call ${settings.brandName}`}>
                  <Phone aria-hidden="true" />
                  <span>CALL NOW</span>
                </a>
              )}
              {settings.whatsappNumber && (
                <a className={styles.whatsapp} href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
                  <MessageCircle aria-hidden="true" />
                  <span>WHATSAPP</span>
                </a>
              )}
            </div>
            <div className={styles.phoneNumbers}>
              {settings.phones.map((phone) => (
                <a key={phone.number} href={telHref(phone.number)}>
                  {phone.display}
                </a>
              ))}
            </div>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          <a href="/">Home</a>
          <a href={section("services")}>Services</a>
          <button
            ref={triggerRef}
            type="button"
            className={`${styles.areasTrigger} ${styles.desktopAreasTrigger}`}
            aria-expanded={open}
            aria-haspopup="true"
            onClick={() => {
              place();
              setOpen((value) => !value);
            }}
          >
            Areas
            <ChevronDown size={13} aria-hidden="true" />
          </button>
          <a href="#mobile-areas-menu" className={`${styles.areasTrigger} ${styles.mobileAreasLink}`}>
            Areas
            <ChevronDown size={13} aria-hidden="true" />
          </a>
          <a href="/recent-work" className={styles.navStack}>
            Recent Work
          </a>
          <a href={section("about")}>About</a>
          <a href={section("contact")}>Contact</a>
        </nav>
      </header>

      {mounted &&
        open &&
        createPortal(
          <div
            ref={dropdownRef}
            className={`${styles.areasDropdown} epsAreasDropdown`}
            style={{ top: position.top, left: position.left }}
          >
            {nav.map((county) => (
              <div key={county.path} className="epsAreasGroup">
                <a href={county.path} className="epsAreasCounty" onClick={() => setOpen(false)}>
                  {county.name}
                </a>
                {county.towns.map((town) => (
                  <a key={town.path} href={town.path} onClick={() => setOpen(false)}>
                    {town.name}
                  </a>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}

      {/* Phone menu: opens with the Areas link (CSS :target), no script needed. */}
      <section id="mobile-areas-menu" className={styles.mobileAreasPopup} aria-labelledby="mobile-areas-title">
        <div className={styles.mobileAreasTop}>
          <div>
            <span className={styles.mobileAreasEyebrow}>{settings.brandName.toUpperCase()}</span>
            <h2 id="mobile-areas-title">Areas We Cover</h2>
          </div>
          <a href="#areas-menu-closed" className={styles.mobileAreasClose} aria-label="Close Areas menu">
            <X size={24} aria-hidden="true" />
          </a>
        </div>
        <div className={styles.mobileAreasContent}>
          <p>Choose your area to view our local plumbing services.</p>
          {nav.map((county) => (
            <div key={county.path} className={styles.mobileAreasList}>
              <a href={county.path} className={`${styles.mobileAreaItem} epsMobileCounty`}>
                <MapPin size={22} aria-hidden="true" />
                <span>{county.name}</span>
                <ChevronRight size={22} aria-hidden="true" />
              </a>
              {county.towns.map((town) => (
                <a key={town.path} href={town.path} className={styles.mobileAreaItem}>
                  <MapPin size={22} aria-hidden="true" />
                  <span>{town.name}</span>
                  <ChevronRight size={22} aria-hidden="true" />
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.mobileAreasFooter}>
          <a href="#areas-menu-closed" className={styles.mobileAreasCloseBottom}>
            CLOSE MENU
          </a>
        </div>
      </section>
    </>
  );
}
