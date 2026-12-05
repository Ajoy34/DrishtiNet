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

// ── Which glasses for whom ─────────────────────────────────────────────────

export type UseCase = { id: string; who: Bilingual; need: Bilingual; suggest: Bilingual };

/** General suggestions by person and daily use. The final choice is made with the shop or doctor. */
export const useCases: UseCase[] = [
  {
    id: "students",
    who: { en: "Students and children", bn: "শিক্ষার্থী ও শিশু" },
    need: { en: "Clear board and book, glasses that survive play and drops.", bn: "বোর্ড ও বই পরিষ্কার দেখা, খেলাধুলায় সহজে না ভাঙা।" },
    suggest: {
      en: "Single vision in polycarbonate (hard to break), a flexible frame with a good fit behind the ears. Re-check every year: children's power often changes.",
      bn: "পলিকার্বোনেট (সহজে ভাঙে না) সিঙ্গেল ভিশন লেন্স, কানের পেছনে ভালোভাবে বসে এমন নমনীয় ফ্রেম। প্রতি বছর আবার পরীক্ষা: শিশুদের পাওয়ার প্রায়ই বদলায়।",
    },
  },
  {
    id: "screen",
    who: { en: "Office and screen workers", bn: "অফিস ও স্ক্রিনে কাজ করেন যারা" },
    need: { en: "Comfortable sight at computer distance for many hours.", bn: "দীর্ঘ সময় কম্পিউটারের দূরত্বে আরামে দেখা।" },
    suggest: {
      en: "Single vision with anti-reflective coating; blue-cut if you find it more comfortable. Over 40, ask about office (computer) lenses. Take regular screen breaks either way.",
      bn: "অ্যান্টি-রিফ্লেকটিভ কোটিংসহ সিঙ্গেল ভিশন; আরাম পেলে ব্লু কাট। ৪০-এর বেশি হলে অফিস (কম্পিউটার) লেন্স সম্পর্কে জিজ্ঞেস করুন। যেকোনো ক্ষেত্রে স্ক্রিন থেকে নিয়মিত বিরতি নিন।",
    },
  },
  {
    id: "drivers",
    who: { en: "Drivers and riders", bn: "গাড়ি ও মোটরসাইকেল চালক" },
    need: { en: "Sharp distance vision, less glare from headlights and sun.", bn: "দূরের জিনিস পরিষ্কার দেখা, হেডলাইট ও রোদের ঝলক কম।" },
    suggest: {
      en: "Single vision (or progressive over 40) with anti-reflective coating; polarised sunglasses with your power for daytime. Photochromic lenses do not darken much behind a car windscreen.",
      bn: "অ্যান্টি-রিফ্লেকটিভ কোটিংসহ সিঙ্গেল ভিশন (৪০-এর বেশি হলে প্রগ্রেসিভ); দিনের জন্য পাওয়ারসহ পোলারাইজড সানগ্লাস। গাড়ির কাচের ভেতরে ফটোক্রোমিক লেন্স খুব একটা কালো হয় না।",
    },
  },
  {
    id: "outdoor",
    who: { en: "Outdoor workers and farmers", bn: "বাইরে কাজ করেন যারা ও কৃষক" },
    need: { en: "Protection from strong sun, dust and wind.", bn: "কড়া রোদ, ধুলা ও বাতাস থেকে সুরক্ষা।" },
    suggest: {
      en: "Photochromic or tinted lenses with UV protection, in a sturdy frame that wraps a little around the eyes. Safety glasses for grinding, welding or chemicals.",
      bn: "ইউভি সুরক্ষাসহ ফটোক্রোমিক বা টিন্টেড লেন্স, চোখের চারপাশ কিছুটা ঢেকে রাখে এমন মজবুত ফ্রেম। ঘষামাজা, ঝালাই বা রাসায়নিকের কাজে সেফটি গ্লাস।",
    },
  },
  {
    id: "readers",
    who: { en: "Over 40, trouble reading small print", bn: "৪০-এর বেশি, ছোট লেখা পড়তে অসুবিধা" },
    need: { en: "Near vision for phone, newspaper, sewing.", bn: "মোবাইল, পত্রিকা, সেলাইয়ের মতো কাছের কাজ।" },
    suggest: {
      en: "Reading glasses if you see well far away. If you also need distance power: bifocal (lower cost, visible line) or progressive (no line, needs a few days to get used to).",
      bn: "দূরে ভালো দেখলে রিডিং গ্লাস। দূরের পাওয়ারও লাগলে: বাইফোকাল (কম খরচ, রেখা দেখা যায়) অথবা প্রগ্রেসিভ (রেখা নেই, অভ্যস্ত হতে কয়েক দিন লাগে)।",
    },
  },
  {
    id: "high-power",
    who: { en: "High power (about ±4.00 or more)", bn: "বেশি পাওয়ার (প্রায় ±৪.০০ বা তার বেশি)" },
    need: { en: "Thinner, lighter lenses that look better.", bn: "পাতলা, হালকা ও দেখতে ভালো লেন্স।" },
    suggest: {
      en: "High-index lenses (1.67 or 1.74) with anti-reflective coating, in a smaller frame: smaller lenses mean thinner edges.",
      bn: "অ্যান্টি-রিফ্লেকটিভ কোটিংসহ হাই-ইনডেক্স লেন্স (১.৬৭ বা ১.৭৪), ছোট ফ্রেমে: লেন্স ছোট হলে কিনারা পাতলা হয়।",
    },
  },
  {
    id: "sports",
    who: { en: "Sports and active work", bn: "খেলাধুলা ও পরিশ্রমের কাজ" },
    need: { en: "Glasses that stay on and do not shatter.", bn: "চোখে ঠিকমতো থাকে এবং ভেঙে যায় না।" },
    suggest: {
      en: "Polycarbonate lenses in a wrap or sports frame with a strap, or ask an eye doctor whether contact lenses suit you.",
      bn: "স্ট্র্যাপসহ র‍্যাপ বা স্পোর্টস ফ্রেমে পলিকার্বোনেট লেন্স, অথবা কন্টাক্ট লেন্স উপযুক্ত কিনা চক্ষু চিকিৎসককে জিজ্ঞেস করুন।",
    },
  },
];

// ── Reading a prescription ─────────────────────────────────────────────────

export type RxTerm = { term: string; aka: Bilingual; meaning: Bilingual; example: Bilingual };

export const rxTerms: RxTerm[] = [
  {
    term: "RE / LE (OD / OS)",
    aka: { en: "Right eye / left eye", bn: "ডান চোখ / বাম চোখ" },
    meaning: {
      en: "Each eye has its own line. OD (oculus dexter) is the right eye and OS (oculus sinister) the left; OU means both.",
      bn: "প্রতিটি চোখের আলাদা লাইন থাকে। OD মানে ডান চোখ, OS মানে বাম চোখ; OU মানে দুই চোখ।",
    },
    example: { en: "Two eyes often have different powers: that is normal.", bn: "দুই চোখে ভিন্ন পাওয়ার থাকা স্বাভাবিক।" },
  },
  {
    term: "SPH",
    aka: { en: "Sphere: the main power", bn: "স্ফিয়ার: মূল পাওয়ার" },
    meaning: {
      en: "Minus (−) means short sight: far things are blurry. Plus (+) means long sight: near things are harder to see. The bigger the number, the stronger the lens. Powers go in steps of 0.25.",
      bn: "মাইনাস (−) মানে ক্ষীণদৃষ্টি: দূরের জিনিস ঝাপসা। প্লাস (+) মানে দূরদৃষ্টি: কাছের জিনিস দেখতে কষ্ট। সংখ্যা যত বড়, লেন্স তত শক্তিশালী। পাওয়ার ০.২৫ করে বাড়ে-কমে।",
    },
    example: { en: "−2.00 = moderate short sight; +1.50 = mild long sight.", bn: "−২.০০ = মাঝারি ক্ষীণদৃষ্টি; +১.৫০ = হালকা দূরদৃষ্টি।" },
  },
  {
    term: "CYL",
    aka: { en: "Cylinder: astigmatism", bn: "সিলিন্ডার: অ্যাস্টিগম্যাটিজম" },
    meaning: {
      en: "Extra power in one direction, for an eye that is not perfectly round (astigmatism). Blank or 0 means none. Usually written with a minus sign.",
      bn: "এক দিকে বাড়তি পাওয়ার, যে চোখের আকার পুরোপুরি গোল নয় তার জন্য (অ্যাস্টিগম্যাটিজম)। ফাঁকা বা ০ মানে নেই। সাধারণত মাইনাস চিহ্ন দিয়ে লেখা হয়।",
    },
    example: { en: "−0.75 = mild astigmatism.", bn: "−০.৭৫ = হালকা অ্যাস্টিগম্যাটিজম।" },
  },
  {
    term: "AXIS",
    aka: { en: "Direction of the cylinder", bn: "সিলিন্ডারের দিক" },
    meaning: {
      en: "A number from 1 to 180 (degrees) that says which way the cylinder power lies. It only exists when there is a CYL value. It is a direction, not a strength.",
      bn: "১ থেকে ১৮০ (ডিগ্রি) পর্যন্ত একটি সংখ্যা, যা বলে সিলিন্ডার পাওয়ার কোন দিকে। শুধু CYL থাকলেই থাকে। এটি দিক, শক্তি নয়।",
    },
    example: { en: "×180 or ×90: the lens must be turned exactly this way in the frame.", bn: "×১৮০ বা ×৯০: ফ্রেমে লেন্সটি ঠিক এই দিকেই বসাতে হবে।" },
  },
  {
    term: "ADD",
    aka: { en: "Addition: extra power for reading", bn: "অ্যাডিশন: পড়ার জন্য বাড়তি পাওয়ার" },
    meaning: {
      en: "Added to the distance power for near work, usually after 40. Always plus. Used for reading glasses, bifocals and progressives.",
      bn: "কাছের কাজের জন্য দূরের পাওয়ারের সঙ্গে যোগ হয়, সাধারণত ৪০-এর পর। সবসময় প্লাস। রিডিং গ্লাস, বাইফোকাল ও প্রগ্রেসিভে লাগে।",
    },
    example: { en: "SPH −1.00 with ADD +2.00 → reading power +1.00.", bn: "SPH −১.০০ আর ADD +২.০০ → পড়ার পাওয়ার +১.০০।" },
  },
  {
    term: "PD",
    aka: { en: "Pupillary distance", bn: "দুই মণির দূরত্ব" },
    meaning: {
      en: "The distance between the centres of your pupils in millimetres, so each lens centre sits right in front of each eye. Adults are often around 58–68 mm.",
      bn: "দুই চোখের মণির কেন্দ্রের মধ্যে দূরত্ব (মিলিমিটারে), যাতে প্রতিটি লেন্সের কেন্দ্র ঠিক চোখের সামনে বসে। প্রাপ্তবয়স্কদের প্রায়ই ৫৮–৬৮ মিমি।",
    },
    example: { en: "PD 63, or 31.5 / 31.5 for each eye.", bn: "PD ৬৩, বা প্রতি চোখে ৩১.৫ / ৩১.৫।" },
  },
  {
    term: "PRISM",
    aka: { en: "Prism (sometimes)", bn: "প্রিজম (কখনো কখনো)" },
    meaning: {
      en: "Only on some prescriptions, to help the two eyes work together. If you see it, make sure the shop copies it exactly.",
      bn: "শুধু কিছু প্রেসক্রিপশনে থাকে, দুই চোখকে একসঙ্গে কাজ করতে সাহায্য করে। থাকলে দোকান যেন ঠিক হুবহু বসায়, খেয়াল রাখুন।",
    },
    example: { en: "Written like 1Δ BI (base in).", bn: "লেখা থাকে যেমন 1Δ BI (বেস ইন)।" },
  },
];

/** The sample prescription shown on the page, read line by line. */
export const sampleRx = {
  re: { sph: "-2.25", cyl: "-0.75", axis: "180", add: "" },
  le: { sph: "-1.75", cyl: "", axis: "", add: "" },
  pd: "62",
};

// ── How glasses are fitted ─────────────────────────────────────────────────

export const fittingSteps: Bilingual[] = [
  { en: "Bring your latest prescription (or old glasses) to the shop. A prescription is usually best used within about a year.", bn: "সর্বশেষ প্রেসক্রিপশন (বা পুরোনো চশমা) দোকানে নিয়ে যান। প্রেসক্রিপশন সাধারণত এক বছরের মধ্যে ব্যবহার করাই ভালো।" },
  { en: "Choose a frame that sits level, does not touch your cheeks and is about as wide as your face. The frame size (for example 52□18-140) is printed inside the arm.", bn: "এমন ফ্রেম বেছে নিন যা সোজা বসে, গাল ছোঁয় না, আর মুখের প্রস্থের সমান। ফ্রেমের মাপ (যেমন 52□18-140) ডাঁটির ভেতরে লেখা থাকে।" },
  { en: "The shop measures your PD, and for bifocals and progressives also the height of your pupils in the chosen frame (fitting height).", bn: "দোকান আপনার PD মাপে; বাইফোকাল ও প্রগ্রেসিভে বাছাই করা ফ্রেমে মণির উচ্চতাও (ফিটিং হাইট) মাপা হয়।" },
  { en: "Lenses are cut to the frame with each optical centre in front of your pupil, and the cylinder turned to the right axis.", bn: "লেন্স ফ্রেমের মাপে কাটা হয়, প্রতিটির অপটিক্যাল কেন্দ্র মণির সামনে রেখে, আর সিলিন্ডার সঠিক অ্যাক্সিসে ঘুরিয়ে।" },
  { en: "When you collect them, the shop should check the power with a lensmeter and adjust the nose pads and arms so the glasses sit straight and do not slip.", bn: "নেওয়ার সময় দোকান লেন্সমিটারে পাওয়ার মিলিয়ে দেখবে, আর নোজ প্যাড ও ডাঁটি ঠিক করে দেবে যাতে চশমা সোজা থাকে, পিছলে না পড়ে।" },
  { en: "New glasses can feel strange for a few days (up to about two weeks for progressives). If you still get headaches, blur or dizziness after that, go back to the shop to re-check the power and fitting.", bn: "নতুন চশমা কয়েক দিন অস্বস্তিকর লাগতে পারে (প্রগ্রেসিভে প্রায় দুই সপ্তাহ পর্যন্ত)। তারপরও মাথাব্যথা, ঝাপসা বা মাথা ঘোরা থাকলে পাওয়ার ও ফিটিং আবার দেখাতে দোকানে যান।" },
];
