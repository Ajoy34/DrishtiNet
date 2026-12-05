import Link from "next/link";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatBdMobile } from "@/lib/phone";
import { LogoMark, Wordmark } from "./logo";
import { footerNav } from "./nav-items";

export function SiteFooter({ locale, t }: { locale: Locale; t: Dictionary }) {
  const brand = siteConfig.brandName[locale];
  return (
    <footer className="mt-16 border-t bg-muted">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <LogoMark className="size-8" />
            <Wordmark locale={locale} className="text-lg" />
          </div>
          <p className="text-sm text-muted-foreground">{t.footer.tagline}</p>
          <address className="text-sm not-italic text-muted-foreground">
            {siteConfig.contact.address[locale]}
            <br />
            <a href={`tel:${siteConfig.contact.phone}`} className="hover:text-foreground">
              {formatBdMobile(siteConfig.contact.phone)}
            </a>
            <br />
            <a href={`mailto:${siteConfig.contact.email}`} className="break-all hover:text-foreground">
              {siteConfig.contact.email}
            </a>
          </address>
        </div>
        {footerNav.map((group) => (
          <nav key={group.title} aria-label={t.footer[group.title]}>
            <h2 className="mb-3 text-sm font-semibold">{t.footer[group.title]}</h2>
            <ul className="space-y-2 text-sm">
              {group.links.map((link) => (
                <li key={link.key}>
                  <Link
                    href={href(locale, link.path)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {t.nav[link.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground md:flex-row md:justify-between">
          <p>{t.footer.disclaimer}</p>
          <p>
            © {brand}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
