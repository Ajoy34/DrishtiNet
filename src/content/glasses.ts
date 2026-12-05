/**
 * Glasses guide: kinds of prescription lenses, materials, coatings, and approximate prices
 * in Bangladesh. Prices are copied from the public sources listed in `priceSources`, as
 * found on PRICES_CHECKED. They vary by power, shop and brand. Re-check and update the date
 * at least every few months. Never add a price without a source.
 */
import type { Bilingual } from "@/lib/data/types";

export const PRICES_CHECKED = "2026-12-06";

export type LensKind = { id: string; name: Bilingual; forWhom: Bilingual; note?: Bilingual };

/** Lens designs by how many powers they carry. */
export const lensDesigns: LensKind[] = [
  {
    id: "single",
    name: { en: "Single vision", bn: "সিঙ্গেল ভিশন" },
    forWhom: {
      en: "One power across the whole lens. For short sight (minus power), long sight (plus power) or astigmatism (cylinder). The most common lens.",
      bn: "পুরো লেন্সে একটি পাওয়ার। ক্ষীণদৃষ্টি (মাইনাস), দূরদৃষ্টি (প্লাস) বা অ্যাস্টিগম্যাটিজম (সিলিন্ডার)-এর জন্য। সবচেয়ে বেশি ব্যবহৃত লেন্স।",
    },
  },
  {
    id: "reading",
    name: { en: "Reading glasses", bn: "রিডিং গ্লাস (পড়ার চশমা)" },
    forWhom: {
      en: "Plus power for close work, usually from the 40s (presbyopia). Ready-made readers suit some people, but an eye test first is better: the two eyes often need different powers.",
      bn: "কাছের কাজের জন্য প্লাস পাওয়ার, সাধারণত চল্লিশের পর (প্রেসবায়োপিয়া)। তৈরি রিডিং গ্লাস কারো কারো চলে, তবে আগে চোখ পরীক্ষা ভালো: দুই চোখে প্রায়ই ভিন্ন পাওয়ার লাগে।",
    },
  },
  {
    id: "bifocal",
    name: { en: "Bifocal", bn: "বাইফোকাল" },
    forWhom: {
      en: "Two powers in one lens, with a visible line: distance at the top, reading at the bottom. For people who need both and want a lower-cost option.",
      bn: "এক লেন্সে দুটি পাওয়ার, মাঝে একটি দৃশ্যমান রেখা: ওপরে দূরের, নিচে পড়ার। যাদের দুটোই লাগে এবং কম খরচে চান, তাদের জন্য।",
    },
  },
  {
    id: "progressive",
    name: { en: "Progressive (multifocal)", bn: "প্রগ্রেসিভ (মাল্টিফোকাল)" },
    forWhom: {
      en: "Distance, middle and reading powers blending smoothly with no line. Looks like a normal lens; takes a few days to get used to and needs careful fitting.",
      bn: "দূর, মাঝারি ও পড়ার পাওয়ার কোনো রেখা ছাড়াই ধীরে ধীরে মিশে যায়। সাধারণ লেন্সের মতো দেখায়; অভ্যস্ত হতে কয়েক দিন লাগে এবং সঠিক মাপে বসাতে হয়।",
    },
  },
];

/** Lens materials (index: higher = thinner for the same power). */
export const lensMaterials: LensKind[] = [
  {
    id: "standard",
    name: { en: "Standard plastic (1.50–1.56)", bn: "সাধারণ প্লাস্টিক (১.৫০–১.৫৬)" },
    forWhom: { en: "Low to medium power. Light and affordable.", bn: "কম থেকে মাঝারি পাওয়ার। হালকা ও সাশ্রয়ী।" },
  },
  {
    id: "polycarbonate",
    name: { en: "Polycarbonate", bn: "পলিকার্বোনেট" },
    forWhom: { en: "Very impact-resistant. A good choice for children and sports.", bn: "সহজে ভাঙে না। শিশু ও খেলাধুলার জন্য ভালো।" },
  },
  {
    id: "high-index",
    name: { en: "High-index (1.60, 1.67, 1.74)", bn: "হাই-ইনডেক্স (১.৬০, ১.৬৭, ১.৭৪)" },
    forWhom: { en: "Thinner and lighter for high power, roughly above ±4.00.", bn: "বেশি পাওয়ারে (মোটামুটি ±৪.০০-এর বেশি) পাতলা ও হালকা।" },
  },
];

/** Coatings and special lenses. */
export const lensFeatures: LensKind[] = [
  {
    id: "anti-reflective",
    name: { en: "Anti-reflective (multicoat)", bn: "অ্যান্টি-রিফ্লেকটিভ (মাল্টিকোট)" },
    forWhom: { en: "Cuts glare and reflections, useful for night driving and screens.", bn: "আলোর ঝলক ও প্রতিফলন কমায়, রাতে গাড়ি চালানো ও স্ক্রিনে কাজে লাগে।" },
  },
  {
    id: "blue-cut",
    name: { en: "Blue-cut", bn: "ব্লু কাট" },
    forWhom: {
      en: "Filters part of the blue light from screens and lights. Some people find it more comfortable; evidence that it protects eye health is limited.",
      bn: "স্ক্রিন ও আলোর নীল আলোর একটি অংশ আটকায়। কেউ কেউ বেশি আরাম পান; তবে এটি চোখের স্বাস্থ্য রক্ষা করে এমন প্রমাণ সীমিত।",
    },
  },
  {
    id: "photochromic",
    name: { en: "Photochromic", bn: "ফটোক্রোমিক" },
    forWhom: { en: "Clear indoors, darkens in sunlight. One pair for indoors and outdoors.", bn: "ঘরে স্বচ্ছ, রোদে কালো হয়। ঘরে-বাইরে এক চশমাতেই চলে।" },
  },
  {
    id: "uv",
    name: { en: "UV protection", bn: "ইউভি সুরক্ষা" },
    forWhom: { en: "Blocks ultraviolet light from the sun. Many modern lenses include it; ask the shop.", bn: "রোদের অতিবেগুনি রশ্মি আটকায়। অনেক আধুনিক লেন্সে থাকে; দোকানে জিজ্ঞেস করুন।" },
  },
  {
    id: "tinted",
    name: { en: "Tinted or polarised (sunglasses with power)", bn: "টিন্টেড বা পোলারাইজড (পাওয়ারসহ সানগ্লাস)" },
    forWhom: { en: "Your prescription in sunglasses; polarised lenses cut glare from water and roads.", bn: "আপনার পাওয়ারসহ সানগ্লাস; পোলারাইজড লেন্স পানি ও রাস্তার ঝলক কমায়।" },
  },
];

export type PriceRow = { id: string; item: Bilingual; range: string; sources: number[] };

/** Approximate price per pair of lenses (frame not included). */
export const lensPrices: PriceRow[] = [
  { id: "single-basic", item: { en: "Single vision, basic (1.56)", bn: "সিঙ্গেল ভিশন, সাধারণ (১.৫৬)" }, range: "৳350–800", sources: [0] },
  { id: "blue-cut", item: { en: "Blue-cut", bn: "ব্লু কাট" }, range: "৳450–2,000", sources: [0, 1] },
  { id: "photochromic", item: { en: "Photochromic", bn: "ফটোক্রোমিক" }, range: "৳1,500–5,000", sources: [0, 2] },
  { id: "blue-photo", item: { en: "Blue-cut + photochromic", bn: "ব্লু কাট + ফটোক্রোমিক" }, range: "৳3,500–6,000", sources: [3] },
  { id: "high-index", item: { en: "High-index 1.67", bn: "হাই-ইনডেক্স ১.৬৭" }, range: "৳4,000–10,000+", sources: [4, 2] },
  { id: "progressive", item: { en: "Progressive (non-premium)", bn: "প্রগ্রেসিভ (সাধারণ)" }, range: "৳2,500–6,000", sources: [0] },
  { id: "progressive-premium", item: { en: "Progressive, premium digital", bn: "প্রগ্রেসিভ, প্রিমিয়াম ডিজিটাল" }, range: "up to ~৳15,000", sources: [2] },
];

export type BrandRow = { brand: string; examples: Bilingual; range: string | null; sources: number[] };

/** Brand examples seen in Bangladesh. `range: null` = no reliable current price found. */
export const brandPrices: BrandRow[] = [
  { brand: "Essilor", examples: { en: "Essilor Elements blue-cut / photochromic", bn: "এসিলর এলিমেন্টস ব্লু কাট / ফটোক্রোমিক" }, range: "৳1,800–4,500", sources: [2] },
  { brand: "Essilor (Crizal)", examples: { en: "Crizal Rock / Crizal Prevencia, single vision", bn: "ক্রিজাল রক / ক্রিজাল প্রিভেনসিয়া, সিঙ্গেল ভিশন" }, range: "৳7,650–14,700", sources: [5] },
  { brand: "Essilor (Crizal)", examples: { en: "Crizal digital progressive", bn: "ক্রিজাল ডিজিটাল প্রগ্রেসিভ" }, range: "৳11,650–22,150", sources: [6] },
  { brand: "ZEISS", examples: { en: "ZEISS progressive (Light 2D / 3D)", bn: "জাইস প্রগ্রেসিভ (লাইট ২ডি / ৩ডি)" }, range: "৳13,250–38,000", sources: [7] },
  { brand: "Hoya", examples: { en: "General range given for branded lenses (Essilor, ZEISS, Hoya)", bn: "ব্র্যান্ডেড লেন্সের সাধারণ দামের পরিসর (এসিলর, জাইস, হোয়া)" }, range: "৳5,000–15,000+", sources: [0] },
  { brand: "Kodak, Rodenstock, Nikon", examples: { en: "Sold by some shops", bn: "কিছু দোকানে পাওয়া যায়" }, range: null, sources: [] },
];

export const priceSources: { name: string; url: string }[] = [
  { name: "Nine Optic — Eyeglasses price in Bangladesh (2026)", url: "https://nineoptic.com/2026/09/03/eyeglasses-price-in-bangladesh-2026-the-honest-guide/" },
  { name: "OpticoBD — Blue-cut glasses Bangladesh 2026", url: "https://opticobd.com/blue-cut-glasses-bangladesh-complete/" },
  { name: "OpticoBD — Lens price list 2026", url: "https://opticobd.com/chokher-lenser-mulyo-talika-2026/" },
  { name: "Ghorshaji — Blue-cut glasses guide 2026", url: "https://ghorshaji.com/blue-cut-glasses-price-frame-design-bd-2026/" },
  { name: "OpticoBD — High-index lens guide 2026", url: "https://opticobd.com/high-index-lens-bangladesh/" },
  { name: "EyeSpace22 — Crizal Essilor lenses", url: "https://eyespace22.com/crizal-essilor/" },
  { name: "Optical Express — Essilor", url: "https://opticalexpress.com.bd/product-tag/essilor/" },
  { name: "Dhaka Optical Pavilion — ZEISS lenses (listing may be older)", url: "https://dhakaopticalpavilion.com/product-tag/zeiss-lens/" },
];
