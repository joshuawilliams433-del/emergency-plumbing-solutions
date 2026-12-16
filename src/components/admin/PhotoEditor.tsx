"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Loader2, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import type { PhotoEdit } from "../../lib/types";

/*
 * Photo editor: crop, rotate and straighten in the browser before a photo
 * goes on the website. Works with a mouse or a finger.
 *
 * Crop values are stored as fractions of the rotated photo, so the same
 * settings work at any size and the editor can reopen where it was left.
 */

export type Ratio = { label: string; value: number };

const MIN = 0.08;
const MAX_OUTPUT = 2400;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Size of the photo after quarter turns. */
function turnedSize(img: { width: number; height: number }, turns: number) {
  return turns % 2 ? { W: img.height, H: img.width } : { W: img.width, H: img.height };
}

/** Zoom needed so a straightened photo still fills its frame (no empty corners). */
function coverScale(W: number, H: number, deg: number) {
  const t = Math.abs(rad(deg));
  return Math.max((W * Math.cos(t) + H * Math.sin(t)) / W, (W * Math.sin(t) + H * Math.cos(t)) / H);
}

function drawRotated(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, width: number, height: number, turns: number, straighten: number) {
  const { W, H } = turnedSize(img, turns);
  const k = width / W;
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  ctx.rotate(rad(turns * 90 + straighten));
  const s = coverScale(W, H, straighten) * k;
  ctx.scale(s, s);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
  void height;
}

function fullCrop(W: number, H: number, ratio: number) {
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 };
  if (W / H > ratio) {
    const w = (ratio * H) / W;
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  const h = W / (H * ratio);
  return { x: 0, y: (1 - h) / 2, w: 1, h };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Photo couldn't be opened"));
    img.src = src;
  });
}

export default function PhotoEditor({
  src,
  ratios,
  initial,
  onCancel,
  onDone,
  title = "Edit photo",
}: {
  /** Address of the photo to edit (a blob: link or this site's photo). */
  src: string;
  ratios: Ratio[];
  initial?: PhotoEdit;
  onCancel: () => void;
  onDone: (result: Blob, edit: PhotoEdit) => void | Promise<void>;
  title?: string;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState("");
  const [turns, setTurns] = useState(initial?.turns ?? 0);
  const [straighten, setStraighten] = useState(initial?.straighten ?? 0);
  const [ratio, setRatio] = useState(ratios[0]?.value ?? 0);
  const [crop, setCrop] = useState(initial ? { x: initial.x, y: initial.y, w: initial.w, h: initial.h } : null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [saving, setSaving] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ mode: string; startX: number; startY: number; start: { x: number; y: number; w: number; h: number } } | null>(null);

  useEffect(() => {
    let alive = true;
    loadImage(src)
      .then((loaded) => {
        if (!alive) return;
        setImg(loaded);
        if (!initial) {
          const { W, H } = turnedSize(loaded, 0);
          setCrop(fullCrop(W, H, ratios[0]?.value ?? 0));
        }
      })
      .catch(() => alive && setError("This photo couldn't be opened for editing."));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Keep the page behind from scrolling.
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setStage({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const size = img ? turnedSize(img, turns) : { W: 1, H: 1 };
  const fit = img && stage.w ? Math.min(stage.w / size.W, stage.h / size.H) : 0;
  const dw = Math.floor(size.W * fit);
  const dh = Math.floor(size.H * fit);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!img || !canvas || !dw || !dh) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = dw * dpr;
    canvas.height = dh * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRotated(ctx, img, dw * dpr, dh * dpr, turns, straighten);
  }, [img, dw, dh, turns, straighten]);

  const applyRatio = useCallback(
    (value: number, nextTurns = turns) => {
      setRatio(value);
      if (img) {
        const { W, H } = turnedSize(img, nextTurns);
        setCrop(fullCrop(W, H, value));
      }
    },
    [img, turns]
  );

  function rotate(direction: 1 | -1) {
    const next = (turns + direction + 4) % 4;
    setTurns(next);
    applyRatio(ratio, next);
  }

  function reset() {
    setTurns(0);
    setStraighten(0);
    applyRatio(ratios[0]?.value ?? 0, 0);
  }

  /* ---------- Dragging the crop box ---------- */
  function startDrag(event: ReactPointerEvent) {
    if (!crop) return;
    const mode = (event.target as HTMLElement).dataset.mode || "move";
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    drag.current = { mode, startX: event.clientX, startY: event.clientY, start: { ...crop } };
  }

  function onMove(event: ReactPointerEvent) {
    const d = drag.current;
    if (!d || !dw || !dh) return;
    const fx = (event.clientX - d.startX) / dw;
    const fy = (event.clientY - d.startY) / dh;
    const s = d.start;
    if (d.mode === "move") {
      setCrop({ ...s, x: Math.min(1 - s.w, Math.max(0, s.x + fx)), y: Math.min(1 - s.h, Math.max(0, s.y + fy)) });
      return;
    }
    // Corner resize: the opposite corner stays where it is.
    const left = d.mode.includes("w");
    const top = d.mode.includes("n");
    const anchorX = left ? s.x + s.w : s.x;
    const anchorY = top ? s.y + s.h : s.y;
    let w = Math.max(MIN, left ? s.w - fx : s.w + fx);
    let h = Math.max(MIN, top ? s.h - fy : s.h + fy);
    w = Math.min(w, left ? anchorX : 1 - anchorX);
    h = Math.min(h, top ? anchorY : 1 - anchorY);
    if (ratio) {
      const pixelRatio = size.W / size.H;
      // Height that keeps the chosen shape for this width.
      const hForW = (w * pixelRatio) / ratio;
      if (hForW <= (top ? anchorY : 1 - anchorY)) h = hForW;
      else {
        h = top ? anchorY : 1 - anchorY;
        w = (h * ratio) / pixelRatio;
      }
      if (h < MIN) return;
    }
    setCrop({ x: left ? anchorX - w : anchorX, y: top ? anchorY - h : anchorY, w, h });
  }

  function endDrag() {
    drag.current = null;
  }

  /* ---------- Save ---------- */
  async function save() {
    if (!img || !crop) return;
    setSaving(true);
    try {
      const { W, H } = turnedSize(img, turns);
      const scale = Math.min(1, MAX_OUTPUT / Math.max(W * crop.w, H * crop.h));
      const full = document.createElement("canvas");
      full.width = Math.round(W * scale);
      full.height = Math.round(H * scale);
      const fctx = full.getContext("2d");
      if (!fctx) throw new Error("no canvas");
      drawRotated(fctx, img, full.width, full.height, turns, straighten);
      const out = document.createElement("canvas");
      out.width = Math.max(1, Math.round(full.width * crop.w));
      out.height = Math.max(1, Math.round(full.height * crop.h));
      const octx = out.getContext("2d");
      if (!octx) throw new Error("no canvas");
      octx.drawImage(full, Math.round(full.width * crop.x), Math.round(full.height * crop.y), out.width, out.height, 0, 0, out.width, out.height);
      const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) throw new Error("no blob");
      await onDone(blob, { turns, straighten, ...crop });
    } catch {
      setError("The photo couldn't be saved. Try again.");
      setSaving(false);
    }
  }

  const box = crop && dw ? { left: crop.x * dw, top: crop.y * dh, width: crop.w * dw, height: crop.h * dh } : null;

  return createPortal(
    <div className="adm a-editor-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="a-pe-bar">
        <button type="button" className="a-pe-text" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <b>{title}</b>
        <button type="button" className="a-pe-done" onClick={save} disabled={!img || saving || !crop}>
          {saving ? <Loader2 className="a-spin" size={18} aria-hidden="true" /> : "Done"}
        </button>
      </div>

      <div className="a-pe-stage" ref={stageRef} onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
        {!img && !error && <Loader2 className="a-spin a-pe-loading" size={30} aria-hidden="true" />}
        {error && <p className="a-pe-error">{error}</p>}
        {img && dw > 0 && (
          <div className="a-pe-photo" style={{ width: dw, height: dh }}>
            <canvas ref={canvasRef} style={{ width: dw, height: dh }} />
            {box && (
              <div className="a-pe-crop" style={box} onPointerDown={startDrag} data-mode="move">
                <i className="a-pe-grid v1" />
                <i className="a-pe-grid v2" />
                <i className="a-pe-grid h1" />
                <i className="a-pe-grid h2" />
                {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                  <span key={corner} className={`a-pe-handle ${corner}`} data-mode={corner} aria-hidden="true" />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="a-pe-tools">
        <label className="a-pe-slider">
          <span>
            Straighten <b>{straighten > 0 ? "+" : ""}{straighten.toFixed(1)}°</b>
          </span>
          <input
            type="range"
            min={-15}
            max={15}
            step={0.5}
            value={straighten}
            onChange={(e) => {
              const value = Number(e.target.value);
              setStraighten(Math.abs(value) < 0.6 ? 0 : value);
            }}
          />
        </label>
        <div className="a-pe-row">
          <button type="button" onClick={() => rotate(-1)} aria-label="Rotate left">
            <RotateCcw size={20} aria-hidden="true" />
            <span>Left</span>
          </button>
          <button type="button" onClick={() => rotate(1)} aria-label="Rotate right">
            <RotateCw size={20} aria-hidden="true" />
            <span>Right</span>
          </button>
          <button type="button" onClick={reset} aria-label="Reset">
            <Undo2 size={20} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
        {ratios.length > 1 && (
          <div className="a-pe-ratios" role="radiogroup" aria-label="Shape">
            {ratios.map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={ratio === option.value}
                className={ratio === option.value ? "on" : ""}
                onClick={() => applyRatio(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
