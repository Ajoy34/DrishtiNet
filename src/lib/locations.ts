import data from "../../data/bd-locations.json";
import type { Locale } from "@/i18n/config";

export type Place = { key: string; nameEn: string; nameBn: string };
export type District = Place & { upazilas: Place[] };
export type Division = Place & { districts: District[] };

/** 8 divisions → 64 districts → upazilas (upazilas filled by `npm run import:upazilas`). */
export const divisions = data.divisions as Division[];

export const placeName = (place: Place | undefined, locale: Locale) =>
  place ? (locale === "bn" ? place.nameBn : place.nameEn) : "";

export function findDivision(key: string) {
  return divisions.find((d) => d.key === key);
}

export function findDistrict(key: string) {
  for (const division of divisions) {
    const district = division.districts.find((d) => d.key === key);
    if (district) return { division, district };
  }
  return undefined;
}

export function findUpazila(districtKey: string, key: string) {
  return findDistrict(districtKey)?.district.upazilas.find((u) => u.key === key);
}

/** "ধানমন্ডি, ঢাকা" — upazila (if known), district. */
export function areaLabel(districtKey: string, upazilaKey: string, locale: Locale): string {
  const found = findDistrict(districtKey);
  const upazila = upazilaKey ? findUpazila(districtKey, upazilaKey) : undefined;
  return [placeName(upazila, locale), placeName(found?.district, locale)].filter(Boolean).join(", ");
}
