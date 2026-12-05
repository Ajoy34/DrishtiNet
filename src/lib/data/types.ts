/**
 * Plain, serialisable shapes of the Firestore documents the public site reads.
 * Dates are epoch milliseconds so the same objects work at build time and in the browser.
 */
import type { ServiceKey, TreatmentKey } from "@/config/catalog";

export type Bilingual = { bn: string; en: string };
export type Hours = Partial<Record<DayKey, { open: string; close: string } | null>>;
export type DayKey = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";

export type Shop = {
  id: string;
  slug: string;
  name: Bilingual;
  description: string;
  phone: string | null;
  whatsapp: string | null;
  address: Bilingual;
  division: string;
  district: string;
  upazila: string;
  lat: number | null;
  lng: number | null;
  hours: Hours;
  services: ServiceKey[];
  treatments: TreatmentKey[];
  priceRanges: Partial<Record<ServiceKey, { min: number; max: number }>>;
  photos: string[];
  verified: boolean;
  isDemo: boolean;
  nextDoctorVisit: number | null;
};

export type DoctorVisit = {
  id: string;
  shopId: string;
  doctor: { name: string; qualification: string; bmdcRegNo: string; specialty: string };
  date: number;
  startTime: string;
  endTime: string;
  fee: number | null;
  slots: number | null;
};

export type CampService = "vision_test" | "free_glasses" | "referral";

export type Camp = {
  id: string;
  title: Bilingual;
  date: number;
  address: Bilingual;
  lat: number | null;
  lng: number | null;
  partnerShopId: string | null;
  partner: string | null;
  services: CampService[];
  capacity: number | null;
  registeredCount: number;
  status: "upcoming" | "closed" | "cancelled";
  /** Real results entered by admin after the camp. Never estimated. */
  results: { screened?: number; glassesGiven?: number; referrals?: number } | null;
  photos: string[];
  isDemo: boolean;
};

export type FundingTier = { id: string; title: Bilingual; description: Bilingual; order: number };
