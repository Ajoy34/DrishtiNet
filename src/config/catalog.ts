/**
 * Fixed lists used by filters, forms and the seed script.
 * Names only: no medical claims. Treatment explanations are written later
 * and reviewed by a doctor (see Phase 2).
 */

export const services = [
  { key: "prescription_glasses", nameBn: "প্রেসক্রিপশন চশমা", nameEn: "Prescription glasses", icon: "glasses" },
  { key: "fashion_frames", nameBn: "ফ্যাশন ফ্রেম", nameEn: "Fashion frames", icon: "sparkles" },
  { key: "contact_lenses", nameBn: "কন্টাক্ট লেন্স", nameEn: "Contact lenses", icon: "circle-dot" },
  { key: "eye_test", nameBn: "চোখ পরীক্ষা", nameEn: "Eye test", icon: "eye" },
  { key: "doctor_visit", nameBn: "ভিজিটিং ডাক্তার", nameEn: "Visiting doctor", icon: "stethoscope" },
  { key: "kids_eyewear", nameBn: "শিশুদের চশমা", nameEn: "Kids' eyewear", icon: "baby" },
] as const;

export type ServiceKey = (typeof services)[number]["key"];

export const treatments = [
  { key: "cataract_surgery", slug: "cataract-surgery", nameBn: "ছানি অপারেশন", nameEn: "Cataract surgery" },
  { key: "lasik", slug: "lasik", nameBn: "ল্যাসিক", nameEn: "LASIK" },
  {
    key: "glaucoma_management",
    slug: "glaucoma-management",
    nameBn: "গ্লুকোমা চিকিৎসা",
    nameEn: "Glaucoma management",
  },
  { key: "retina_care", slug: "retina-care", nameBn: "রেটিনা চিকিৎসা", nameEn: "Retina care" },
] as const;

export type TreatmentKey = (typeof treatments)[number]["key"];
