import type { Dictionary } from "@/i18n/dictionaries";

type NavKey = keyof Dictionary["nav"];

type NavLink = { key: NavKey; path: string };

/** Eye-care guides, grouped under one header dropdown ("Eye guides"). */
export const guideNav: NavLink[] = [
  { key: "symptomHelper", path: "/eye-check" },
  { key: "eyeTests", path: "/eye-tests" },
  { key: "glassesGuide", path: "/glasses-guide" },
  { key: "eyeHealth", path: "/eye-health" },
  { key: "treatments", path: "/treatments" },
];

/**
 * Header links in order. The "guides" entry is the dropdown holding guideNav.
 * Paths are without the locale prefix.
 */
export const mainNav: (NavLink | { key: "eyeInfo"; group: NavLink[] })[] = [
  { key: "findShop", path: "/find-a-shop" },
  { key: "mart", path: "/mart" },
  { key: "eyeInfo", group: guideNav },
  { key: "doctorVisits", path: "/doctor-visits" },
  { key: "eyeCamps", path: "/eye-camps" },
  { key: "research", path: "/research" },
];

/** Footer link groups. */
export const footerNav: { title: keyof Dictionary["footer"]; links: NavLink[] }[] = [
  {
    title: "explore",
    links: [
      { key: "findShop", path: "/find-a-shop" },
      { key: "mart", path: "/mart" },
      { key: "doctorVisits", path: "/doctor-visits" },
      { key: "symptomHelper", path: "/eye-check" },
      { key: "eyeHealth", path: "/eye-health" },
      { key: "eyeTests", path: "/eye-tests" },
      { key: "glassesGuide", path: "/glasses-guide" },
      { key: "treatments", path: "/treatments" },
      { key: "eyeCamps", path: "/eye-camps" },
    ],
  },
  {
    title: "organisation",
    links: [
      { key: "about", path: "/about" },
      { key: "research", path: "/research" },
      { key: "device", path: "/device" },
      { key: "supportUs", path: "/support-us" },
      { key: "contact", path: "/contact" },
    ],
  },
  {
    title: "forShops",
    links: [{ key: "partner", path: "/partner" }],
  },
  {
    title: "legal",
    links: [
      { key: "privacy", path: "/privacy" },
      { key: "terms", path: "/terms" },
      { key: "medicalDisclaimer", path: "/medical-disclaimer" },
    ],
  },
];
