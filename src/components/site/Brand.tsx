import type { Img } from "../../lib/types";

/*
 * The logo. Until a logo is uploaded in the admin panel (Settings), the
 * brand name is shown as a clean text wordmark instead.
 */
export default function Brand({
  logo,
  brandName,
  className,
  wordmarkClassName,
  preview,
}: {
  logo: Img;
  brandName: string;
  className?: string;
  wordmarkClassName?: string;
  preview?: boolean;
}) {
  if (logo.url) {
    return (
      <img
        src={logo.url}
        alt={logo.alt || brandName}
        width={logo.width}
        height={logo.height}
        className={className}
        fetchPriority="high"
      />
    );
  }
  const words = brandName.split(" ");
  const last = words.pop();
  return (
    <span className={`epsWordmark ${wordmarkClassName ?? ""}`} data-slot={preview ? "Logo (Settings)" : undefined} data-field={preview ? "settings:logo" : undefined}>
      <span>{words.join(" ")}</span>
      <strong>{last}</strong>
    </span>
  );
}
