"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { JobPhoto } from "../../lib/types";
import styles from "./RecentJobs.module.css";

/*
 * Swipeable photo strip for a job card.
 *
 * - Phones/tablets: native swipe (scroll-snap), one photo at a time.
 * - Computers: drag with the mouse, or use the arrow buttons / dots.
 * - Keyboard: Left/Right arrow keys when the gallery is focused.
 *
 * Every <img> is still in the server-rendered HTML, so Google sees them all.
 */

type Props = {
  photos: JobPhoto[];
  /** Label for screen readers, e.g. the job headline. */
  label: string;
};

export default function JobPhotoGallery({ photos, label }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const multiple = photos.length > 1;

  // Mouse-drag state (touch uses the browser's own swipe).
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(photos.length - 1, next));
      track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
      setIndex(clamped);
    },
    [photos.length],
  );

  // Keep the dots/counter in sync however the strip was moved.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !multiple) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = track.clientWidth || 1;
        setIndex(Math.round(track.scrollLeft / width));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, [multiple]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!multiple || event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    };
    track.setPointerCapture(event.pointerId);
    track.dataset.dragging = "true";
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    const delta = event.clientX - state.startX;
    if (Math.abs(delta) > 4) state.moved = true;
    track.scrollLeft = state.startScroll - delta;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    state.active = false;
    delete track.dataset.dragging;
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    // Snap to the nearest photo, nudging forward/back on a short flick.
    const delta = event.clientX - state.startX;
    const width = track.clientWidth || 1;
    const from = Math.round(state.startScroll / width);
    let target = Math.round(track.scrollLeft / width);
    if (target === from && Math.abs(delta) > width * 0.15) {
      target = from + (delta < 0 ? 1 : -1);
    }
    goTo(target);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    }
  }

  return (
    <>
      <div
        ref={trackRef}
        className={styles.photos}
        data-multiple={multiple ? "true" : undefined}
        {...(multiple
          ? {
              role: "region",
              "aria-roledescription": "carousel",
              "aria-label": `Photos: ${label}`,
              tabIndex: 0,
              onKeyDown,
              onPointerDown,
              onPointerMove,
              onPointerUp: endDrag,
              onPointerCancel: endDrag,
            }
          : {})}
      >
        {photos.map((photo) => (
          <img
            key={photo.url}
            src={photo.url}
            srcSet={`${photo.urlSmall} 640w, ${photo.url} ${photo.width}w`}
            sizes="(max-width: 700px) 92vw, (max-width: 980px) 46vw, 370px"
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ))}
      </div>

      {multiple && (
        <>
          <button
            type="button"
            className={`${styles.photoArrow} ${styles.photoPrev}`}
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous photo"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.photoArrow} ${styles.photoNext}`}
            onClick={() => goTo(index + 1)}
            disabled={index === photos.length - 1}
            aria-label="Next photo"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>

          <div className={styles.photoDots}>
            {photos.map((photo, i) => (
              <button
                key={photo.url}
                type="button"
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>

          <span className={styles.photoCount} aria-live="polite">
            {index + 1} / {photos.length}
          </span>
        </>
      )}
    </>
  );
}
