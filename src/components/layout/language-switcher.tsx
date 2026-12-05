"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LOCALE_COOKIE, switchLocalePath, type Locale } from "@/i18n/config";

/** Links to the same page in the other language and remembers the choice. */
export function LanguageSwitcher({
  locale,
  label,
  ariaLabel,
}: {
  locale: Locale;
  label: string;
  ariaLabel: string;
}) {
  const pathname = usePathname();
  const other: Locale = locale === "bn" ? "en" : "bn";

  return (
    <Link
      href={switchLocalePath(pathname, other)}
      hrefLang={other}
      lang={other}
      title={ariaLabel}
      className={buttonVariants({ variant: "ghost", size: "sm" })}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      <Languages aria-hidden="true" />
      {label}
    </Link>
  );
}
