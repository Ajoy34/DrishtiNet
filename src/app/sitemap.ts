import type { MetadataRoute } from "next";
import { articles } from "@/content/eye-health";
import { locales } from "@/i18n/config";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";

export const dynamic = "force-static";

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

const pages = [
  "",
  "/find-a-shop",
  "/mart",
  "/doctor-visits",
  "/eye-health",
  "/eye-check",
  "/eye-tests",
  "/glasses-guide",
  "/treatments",
  "/research",
  "/device",
  "/eye-camps",
  "/support-us",
  "/partner",
  "/partner/apply",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/medical-disclaimer",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const shops = (await getApprovedShopsAtBuild()).filter((s) => !s.isDemo);
  const paths = [
    ...pages,
    ...articles.filter((a) => a.status === "reviewed").map((a) => `/eye-health/${a.slug}`),
    ...shops.map((s) => `/shops/${s.slug}`),
  ];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${site}/${locale}${path}/`,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site}/${l}${path}/`])) },
    })),
  );
}
