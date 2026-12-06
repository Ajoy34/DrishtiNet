import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";
import { DisplaySettings } from "./display-settings";
import { LanguageSwitcher } from "./language-switcher";
import { LogoMark, Wordmark } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavDropdown } from "./nav-dropdown";
import { mainNav } from "./nav-items";

type Props = { locale: Locale; t: Dictionary };

export function SiteHeader({ locale, t }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
        <Link
          href={href(locale)}
          className="flex items-center gap-2"
          aria-label={siteConfig.brandName[locale]}
        >
          <LogoMark />
          <Wordmark locale={locale} className="text-xl" />
        </Link>

        <nav aria-label={t.nav.mainNav} className="ml-1 hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {mainNav.map((item) =>
              "group" in item ? (
                <li key={item.key}>
                  <NavDropdown label={t.nav[item.key]}>
                    <ul>
                      {item.group.map((g) => (
                        <li key={g.key}>
                          <Link href={href(locale, g.path)} className="block rounded-md px-3 py-2.5 hover:bg-accent">
                            {t.nav[g.key]}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </NavDropdown>
                </li>
              ) : (
                <li key={item.key}>
                  <Link
                    href={href(locale, item.path)}
                    className="rounded-md px-2 py-2 text-[0.95rem] whitespace-nowrap text-foreground/80 hover:bg-accent hover:text-foreground"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link
            href={href(locale, "/partner")}
            className={cn(buttonVariants({ variant: "cta", size: "sm" }), "hidden md:inline-flex")}
          >
            {t.nav.partner}
          </Link>
          <div className="hidden sm:block">
            <DisplaySettings labels={t.a11y} />
          </div>
          <LanguageSwitcher locale={locale} label={t.nav.language} ariaLabel={t.nav.languageLabel} />
          <div className="hidden sm:block">
            {/* Client-side: shows the name once Firebase Auth restores the session. */}
            <AccountMenu locale={locale} labels={{ signIn: t.nav.signIn, signOut: t.nav.signOut, dashboard: t.nav.dashboard }} />
          </div>

          <MobileMenu label={t.nav.menu}>
            <nav aria-label={t.nav.mainNav}>
              <ul className="flex flex-col">
                {mainNav.map((item) =>
                  "group" in item ? (
                    <li key={item.key} className="my-1 rounded-lg bg-secondary/60 py-1">
                      <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t.nav[item.key]}</p>
                      <ul>
                        {item.group.map((g) => (
                          <li key={g.key}>
                            <Link href={href(locale, g.path)} className="block rounded-md px-3 py-2.5 text-base hover:bg-accent">
                              {t.nav[g.key]}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.key}>
                      <Link
                        href={href(locale, item.path)}
                        className="block rounded-md px-3 py-3 text-base hover:bg-accent"
                      >
                        {t.nav[item.key]}
                      </Link>
                    </li>
                  ),
                )}
                <li className="mt-2 border-t pt-2">
                  <Link
                    href={href(locale, "/partner")}
                    className="block rounded-md px-3 py-3 text-base font-semibold text-primary hover:bg-accent"
                  >
                    {t.nav.partner}
                  </Link>
                </li>
              </ul>
            </nav>
            {/* On small phones these controls live here instead of the header bar. */}
            <div className="mt-2 flex flex-col gap-3 border-t px-3 pt-3 pb-1 sm:hidden">
              <AccountMenu locale={locale} labels={{ signIn: t.nav.signIn, signOut: t.nav.signOut, dashboard: t.nav.dashboard }} />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t.a11y.displaySettings}</span>
                <DisplaySettings labels={t.a11y} />
              </div>
            </div>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
