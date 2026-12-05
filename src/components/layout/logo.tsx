import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * DrishtiNet mark: an eye whose two corners are network nodes, so the eye itself
 * is the link between them. The amber iris uses the CTA accent.
 * Kept simple so it still reads at 16px (src/app/icon.svg is the favicon copy).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9 shrink-0", className)} fill="none">
      <rect width="40" height="40" rx="11" className="fill-primary" />
      <path
        d="M7.5 20C11 13.6 15.2 10.5 20 10.5S29 13.6 32.5 20C29 26.4 24.8 29.5 20 29.5S11 26.4 7.5 20Z"
        className="stroke-primary-foreground"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="20" r="2.6" className="fill-cta stroke-primary" strokeWidth="1.2" />
      <circle cx="32.5" cy="20" r="2.6" className="fill-cta stroke-primary" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="5.4" className="fill-cta" />
      <circle cx="20" cy="20" r="2.4" className="fill-primary" />
      <circle cx="21.7" cy="18.3" r="1" className="fill-primary-foreground" />
    </svg>
  );
}

/** Two-tone brand name: "Drishti" bold in the primary colour, "Net" lighter. */
export function Wordmark({ locale, className }: { locale: Locale; className?: string }) {
  const [first, second] = siteConfig.brandParts[locale];
  return (
    <span className={cn("leading-tight whitespace-nowrap", className)}>
      <span className="font-bold text-primary">{first}</span>
      <span className="font-medium text-foreground/75">{second}</span>
    </span>
  );
}
