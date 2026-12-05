import type { Locale } from "@/i18n/config";
import { photoUrl, photos, type PhotoKey } from "@/content/photos";
import { cn } from "@/lib/utils";

/**
 * A credited, lazy-loaded photo. `ratio` is width/height for the crop; the browser picks the
 * smallest file that fits (light on mobile data).
 */
export function Photo({
  name,
  locale,
  className,
  ratio = 4 / 3,
  sizes = "(min-width: 1024px) 40vw, 100vw",
  priority = false,
  credit = true,
  creditLabel,
}: {
  name: PhotoKey;
  locale: Locale;
  className?: string;
  ratio?: number;
  sizes?: string;
  priority?: boolean;
  credit?: boolean;
  /** "Photo" / "ছবি" */
  creditLabel?: string;
}) {
  const p = photos[name];
  const widths = [400, 700, 1100];
  return (
    <figure className={cn("relative overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimiser; Unsplash resizes */}
      <img
        src={photoUrl(p, 700, Math.round(700 / ratio))}
        srcSet={widths.map((w) => `${photoUrl(p, w, Math.round(w / ratio))} ${w}w`).join(", ")}
        sizes={sizes}
        alt={p.alt[locale]}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="size-full object-cover"
        style={{ aspectRatio: String(ratio) }}
      />
      {credit ? (
        <figcaption className="absolute right-1.5 bottom-1.5 rounded bg-black/45 px-1.5 py-0.5 text-[10px] leading-tight text-white/90">
          {creditLabel ?? "Photo"}:{" "}
          <a href={p.creditUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
            {p.credit}
          </a>{" "}
          /{" "}
          <a href={p.pageUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
            Unsplash
          </a>
        </figcaption>
      ) : null}
    </figure>
  );
}
