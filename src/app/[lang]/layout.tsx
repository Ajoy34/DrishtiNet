import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/config/site";
import { isLocale, locales } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { fill } from "@/lib/utils";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/**
 * Restores the visitor's text-size and contrast choices before the first paint,
 * so the page does not flash at the default size.
 */
const displayPrefsScript = `try{var d=document.documentElement,s=localStorage.getItem("textSize"),c=localStorage.getItem("contrast");if(s)d.dataset.textSize=s;if(c)d.dataset.contrast=c}catch(e){}`;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0f6b70",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionaryFor(lang);
  const brand = siteConfig.brandName[lang];
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: fill(t.meta.title, { brand }), template: `%s | ${brand}` },
    description: t.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: { bn: "/bn", en: "/en" },
    },
    openGraph: {
      type: "website",
      siteName: brand,
      locale: lang === "bn" ? "bn_BD" : "en_US",
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionaryFor(lang);

  return (
    <html
      lang={lang}
      className={`${inter.variable} ${hindSiliguri.variable} h-full`}
      // The inline script below may set data-* attributes before React hydrates.
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <Script id="display-prefs" strategy="beforeInteractive">
          {displayPrefsScript}
        </Script>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:shadow"
        >
          {t.a11y.skipToContent}
        </a>
        <SiteHeader locale={lang} t={t} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={lang} t={t} />
      </body>
    </html>
  );
}
