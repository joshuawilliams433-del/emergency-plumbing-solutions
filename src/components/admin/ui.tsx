"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronLeft } from "lucide-react";

/* Small building blocks used across the admin panel. */

export function TopBar({
  title,
  back,
  backLabel = "Back",
  right,
  site,
}: {
  title: string;
  back?: string;
  backLabel?: string;
  right?: ReactNode;
  site?: string;
}) {
  return (
    <header className="a-bar">
      <div className="a-bar-in">
        <div className="a-bar-left">
          {back ? (
            <a href={back} className="a-back">
              <ChevronLeft size={22} aria-hidden="true" />
              <span>{backLabel}</span>
            </a>
          ) : (
            <a href="/admin" className="a-mark" aria-label="All sites">
              <span className="a-mark-dot" aria-hidden="true" />
              <span>Plumbing Admin</span>
            </a>
          )}
        </div>
        <div className="a-bar-title">
          {site && <small>{site}</small>}
          <strong>{title}</strong>
        </div>
        <div className="a-bar-right">{right}</div>
      </div>
    </header>
  );
}

export function Field({
  label,
  hint,
  children,
  count,
  max,
  id,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  count?: number;
  max?: number;
  id?: string;
}) {
  return (
    <div className="a-field" id={id}>
      <div className="a-field-head">
        <span className="a-label">{label}</span>
        {typeof count === "number" && max ? (
          <span className={`a-count${count > max ? " a-over" : ""}`}>
            {count}/{max}
          </span>
        ) : null}
      </div>
      {children}
      {hint && <p className="a-hint">{hint}</p>}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  ...rest
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return <input className="a-input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // Grows with its content, so long text is easy to read on a phone.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, 640)}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      className="a-input a-textarea"
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Switch({
  label,
  hint,
  checked,
  onChange,
  name,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  name?: string;
}) {
  const id = useId();
  return (
    <label className="a-switch-row" htmlFor={id}>
      <span>
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
      <input id={id} name={name} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i className="a-switch" aria-hidden="true" />
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="a-seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={value === option.value ? "on" : ""}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** A short message that fades out after a few seconds. */
export function useToast() {
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.bad ? 9000 : 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  const node = toast ? (
    <div className={`a-toast${toast.bad ? " bad" : ""}`} role={toast.bad ? "alert" : "status"} onClick={() => setToast(null)}>
      {!toast.bad && <Check size={17} aria-hidden="true" />}
      {toast.text}
    </div>
  ) : null;
  const show = useCallback((text: string, bad = false) => setToast({ text, bad }), []);
  return { show, node };
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="a-empty">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/** Shrinks a phone photo before upload so it sends quickly on mobile data. */
export async function shrinkPhoto(file: File, maxSide = 2400): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  } catch {
    source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    }).catch(() => null as unknown as HTMLImageElement);
    if (!source) return file;
  }
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  if (scale === 1 && file.size < 3.5 * 1024 * 1024 && /jpe?g|png|webp/.test(file.type)) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  return blob ?? file;
}
