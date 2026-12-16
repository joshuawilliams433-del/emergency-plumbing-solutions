"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Phone, X } from "lucide-react";
import type { Phone as PhoneNumber } from "../../lib/types";
import { telHref } from "../../lib/site";

/*
 * The "choose a number" popup.
 * Any element with a data-call attribute opens it, so the page sections
 * themselves can stay as server-rendered HTML.
 */
export default function CallModal({
  brandName,
  phones,
  tagline,
}: {
  brandName: string;
  phones: PhoneNumber[];
  tagline: string;
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const trigger = (event.target as HTMLElement | null)?.closest("[data-call]");
      if (!trigger) return;
      event.preventDefault();
      previous.current = trigger as HTMLElement;
      setOpen(true);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab" && modalRef.current) {
        const items = Array.from(modalRef.current.querySelectorAll<HTMLElement>("button, a[href]"));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKey);
      previous.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="phoneModalOverlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        ref={modalRef}
        className="phoneModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="phone-modal-title"
      >
        <button
          ref={closeRef}
          type="button"
          className="phoneModalClose"
          aria-label="Close phone popup"
          onClick={() => setOpen(false)}
        >
          <X size={22} />
        </button>
        <div className="phoneModalIcon">
          <Phone size={26} />
        </div>
        <h2 id="phone-modal-title">Call {brandName}</h2>
        <p>Choose which number you would like to call.</p>
        <div className="phoneModalOptions">
          {phones.map((phone) => (
            <a
              key={phone.number}
              href={telHref(phone.number)}
              className="phoneModalOption"
              onClick={() => setOpen(false)}
            >
              <Phone size={20} />
              <span>{phone.display}</span>
              <ArrowRight size={19} />
            </a>
          ))}
        </div>
        <p className="phoneModalNote">{tagline.replace(/·/g, "|")}</p>
      </div>
    </div>
  );
}
