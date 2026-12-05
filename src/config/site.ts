/**
 * Site-wide settings. Everything in [SQUARE BRACKETS] is a placeholder
 * that the team must fill in before launch (see docs/BUILD_SPEC.md §10).
 */

export type PartnershipModel = "free" | "monthly_fee" | "commission" | "undecided";

export const siteConfig = {
  brandName: {
    bn: "দৃষ্টিনেট",
    en: "DrishtiNet",
  },
  /** The brand split for the two-tone wordmark in the header and footer. */
  brandParts: {
    bn: ["দৃষ্টি", "নেট"],
    en: ["Drishti", "Net"],
  },
  domain: "[DOMAIN]",
  contact: {
    /** E.164, used for tel: links. Shown as 01533-033515. */
    phone: "+8801533033515",
    email: "ajoyshutradhar53@gmail.com",
    address: {
      bn: "[OFFICE ADDRESS]",
      en: "[OFFICE ADDRESS]",
    },
  },
  /** How partner shops pay us. Rendered on /partner from this value. */
  partnershipModel: "commission" as PartnershipModel,
} as const;
