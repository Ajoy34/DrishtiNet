/**
 * Turns raw Firestore data (from the REST API at build time, or the SDK in the browser)
 * into the shapes in ./types. Unknown or missing fields get safe defaults, so a half-filled
 * document never breaks a page.
 */
import { services as serviceList, treatments as treatmentList } from "@/config/catalog";
import type { Bilingual, Camp, CampService, DoctorVisit, FundingTier, Shop } from "./types";

type Raw = Record<string, unknown>;

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Raw => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {});

/** Timestamp-like → epoch ms. Accepts ms numbers, Date, SDK Timestamps and ISO strings. */
export function toMillis(v: unknown): number | null {
  if (typeof v === "number") return v;
  if (v instanceof Date) return v.getTime();
  if (typeof v === "string") {
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : t;
  }
  if (v && typeof v === "object" && "toMillis" in v && typeof v.toMillis === "function") {
    return (v as { toMillis: () => number }).toMillis();
  }
  return null;
}

/** { lat, lng } from an SDK GeoPoint ({latitude, longitude}) or REST ({latitude, longitude}). */
function latLng(v: unknown): { lat: number | null; lng: number | null } {
  const o = obj(v);
  return { lat: num(o.latitude), lng: num(o.longitude) };
}

/** Accepts {bn, en}, or separate xxxBn / xxxEn fields, or one plain string. */
function bilingual(raw: Raw, field: string): Bilingual {
  const v = raw[field];
  if (typeof v === "string") return { bn: v, en: v };
  const o = obj(v);
  const bn = str(o.bn) || str(raw[`${field}Bn`]);
  const en = str(o.en) || str(raw[`${field}En`]);
  return { bn: bn || en, en: en || bn };
}

const serviceKeys = new Set<string>(serviceList.map((s) => s.key));
const treatmentKeys = new Set<string>(treatmentList.map((t) => t.key));
const campServices = new Set<string>(["vision_test", "free_glasses", "referral"]);

export function normaliseShop(id: string, raw: Raw): Shop {
  const { lat, lng } = latLng(raw.location);
  return {
    id,
    slug: str(raw.slug, id),
    name: bilingual(raw, "name"),
    description: str(raw.description),
    phone: str(raw.phone) || null,
    whatsapp: str(raw.whatsapp) || null,
    address: bilingual(raw, "address"),
    division: str(raw.division),
    district: str(raw.district),
    upazila: str(raw.upazila),
    lat,
    lng,
    hours: obj(raw.hours) as Shop["hours"],
    services: arr(raw.services).filter((s): s is Shop["services"][number] => serviceKeys.has(String(s))),
    treatments: arr(raw.treatments).filter((t): t is Shop["treatments"][number] =>
      treatmentKeys.has(String(t)),
    ),
    priceRanges: obj(raw.priceRanges) as Shop["priceRanges"],
    photos: arr(raw.photos).filter((p): p is string => typeof p === "string"),
    verified: raw.verified === true,
    isDemo: raw.isDemo === true,
    nextDoctorVisit: toMillis(raw.nextDoctorVisit),
  };
}

export function normaliseVisit(id: string, shopId: string, raw: Raw): DoctorVisit {
  const d = obj(raw.doctor);
  return {
    id,
    shopId,
    doctor: {
      name: str(d.name),
      qualification: str(d.qualification),
      bmdcRegNo: str(d.bmdcRegNo),
      specialty: str(d.specialty),
    },
    date: toMillis(raw.date) ?? 0,
    startTime: str(raw.startTime),
    endTime: str(raw.endTime),
    fee: num(raw.fee),
    slots: num(raw.slots),
  };
}

export function normaliseCamp(id: string, raw: Raw): Camp {
  const { lat, lng } = latLng(raw.location);
  const status = str(raw.status);
  const results = obj(raw.results);
  return {
    id,
    title: bilingual(raw, "title"),
    date: toMillis(raw.date) ?? 0,
    address: bilingual(raw, "address"),
    lat,
    lng,
    partnerShopId: str(raw.partnerShopId) || null,
    partner: str(raw.partner) || null,
    services: arr(raw.services).filter((s): s is CampService => campServices.has(String(s))),
    capacity: num(raw.capacity),
    registeredCount: num(raw.registeredCount) ?? 0,
    status: status === "closed" || status === "cancelled" ? status : "upcoming",
    results: Object.keys(results).length
      ? {
          screened: num(results.screened) ?? undefined,
          glassesGiven: num(results.glassesGiven) ?? undefined,
          referrals: num(results.referrals) ?? undefined,
        }
      : null,
    photos: arr(raw.photos).filter((p): p is string => typeof p === "string"),
    isDemo: raw.isDemo === true,
  };
}

export function normaliseTier(id: string, raw: Raw): FundingTier {
  return {
    id,
    title: bilingual(raw, "title"),
    description: bilingual(raw, "description"),
    order: num(raw.order) ?? 0,
  };
}
