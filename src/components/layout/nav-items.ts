import type { Dictionary } from "@/i18n/dictionaries";

type NavKey = keyof Dictionary["nav"];

/** Links shown in the header, in order. Paths are without the locale prefix. */
export const mainNav: { key: NavKey; path: string }[] = [
  { key: "findShop", path: "/find-a-shop" },
  { key: "mart", path: "/mart" },
  { key: "doctorVisits", path: "/doctor-visits" },
  { key: "eyeHealth", path: "/eye-health" },
  { key: "eyeCamps", path: "/eye-camps" },
  { key: "research", path: "/research" },
];

/** Footer link groups. */
export const footerNav: { title: keyof Dictionary["footer"]; links: { key: NavKey; path: string }[] }[] = [
  {
    title: "explore",
    links: [
      { key: "findShop", path: "/find-a-shop" },
      { key: "mart", path: "/mart" },
      { key: "doctorVisits", path: "/doctor-visits" },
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
