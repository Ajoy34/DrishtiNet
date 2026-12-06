/**
 * DrishtiMart banners and tips. House notices only: they point to real DrishtiNet pages and
 * make no price or discount claims. Add paid partner ads here later, marked `sponsored: true`.
 */
import type { Bilingual } from "@/lib/data/types";

export type MartAd = {
  id: string;
  tag: Bilingual;
  title: Bilingual;
  body: Bilingual;
  cta: Bilingual;
  /** Path without the locale prefix; may end in /?query or /#anchor. */
  path: string;
  icon: "tent" | "map" | "chat" | "rx" | "tag" | "store";
  tone: string;
  sponsored?: boolean;
};

export const martAds: MartAd[] = [
  {
    id: "camps",
    tag: { en: "Free", bn: "বিনামূল্যে" },
    title: { en: "Free eye camps for children and families", bn: "শিশু ও পরিবারের জন্য বিনামূল্যে চক্ষু শিবির" },
    body: {
      en: "Vision tests and glasses at camps run with local partners. See upcoming camps and register in a minute.",
      bn: "স্থানীয় সহযোগীদের সঙ্গে আয়োজিত শিবিরে চোখ পরীক্ষা ও চশমা। আসন্ন শিবির দেখুন, এক মিনিটে নিবন্ধন করুন।",
    },
    cta: { en: "See camps", bn: "শিবির দেখুন" },
    path: "/eye-camps/",
    icon: "tent",
    tone: "from-teal-600 to-primary text-primary-foreground",
  },
  {
    id: "helper",
    tag: { en: "New", bn: "নতুন" },
    title: { en: "Eye problem? Find out which doctor to see", bn: "চোখে সমস্যা? জানুন কোন চিকিৎসক দেখাবেন" },
    body: {
      en: "Answer five quick questions to learn the common causes, how soon to go and which eye doctor to see.",
      bn: "পাঁচটি ছোট প্রশ্নের উত্তর দিয়ে জানুন সাধারণ কারণ, কত দ্রুত যেতে হবে আর কোন চক্ষু চিকিৎসক দেখাবেন।",
    },
    cta: { en: "Start now", bn: "এখনই শুরু করুন" },
    path: "/eye-check/",
    icon: "chat",
    tone: "from-violet-600 to-indigo-700 text-white",
  },
  {
    id: "test-first",
    tag: { en: "Before you order", bn: "অর্ডারের আগে" },
    title: { en: "Get your eyes tested first", bn: "আগে চোখ পরীক্ষা করান" },
    body: {
      en: "Glasses work best with an up-to-date prescription. Find a partner eye shop or visiting doctor near you.",
      bn: "হালনাগাদ প্রেসক্রিপশনে চশমা সবচেয়ে ভালো কাজ করে। কাছের পার্টনার চশমার দোকান বা ভিজিটিং ডাক্তার খুঁজুন।",
    },
    cta: { en: "Find near me", bn: "আমার কাছে খুঁজুন" },
    path: "/find-a-shop/?mode=near",
    icon: "map",
    tone: "from-sky-500 to-sky-700 text-white",
  },
  {
    id: "rx",
    tag: { en: "Guide", bn: "গাইড" },
    title: { en: "What do −2.00 and +1.50 mean?", bn: "−২.০০ আর +১.৫০ মানে কী?" },
    body: {
      en: "Type your prescription and see every number (SPH, CYL, AXIS, ADD) explained in plain words.",
      bn: "আপনার প্রেসক্রিপশন লিখুন, প্রতিটি সংখ্যা (SPH, CYL, AXIS, ADD) সহজ ভাষায় বুঝে নিন।",
    },
    cta: { en: "Read my prescription", bn: "প্রেসক্রিপশন বুঝুন" },
    path: "/glasses-guide/#rx",
    icon: "rx",
    tone: "from-amber-300 to-amber-500 text-amber-950",
  },
  {
    id: "prices",
    tag: { en: "Price guide", bn: "দামের গাইড" },
    title: { en: "Lens prices in Bangladesh, compared", bn: "বাংলাদেশে লেন্সের দাম, তুলনা করে" },
    body: {
      en: "Single vision, blue-cut, photochromic and progressive: what they usually cost and who they suit.",
      bn: "সিঙ্গেল ভিশন, ব্লু-কাট, ফটোক্রোমিক ও প্রগ্রেসিভ: সাধারণত কত দাম এবং কার জন্য উপযোগী।",
    },
    cta: { en: "Compare prices", bn: "দাম তুলনা করুন" },
    path: "/glasses-guide/#prices",
    icon: "tag",
    tone: "from-rose-500 to-orange-500 text-white",
  },
  {
    id: "partner",
    tag: { en: "For eye shops", bn: "চশমার দোকানের জন্য" },
    title: { en: "Feature your shop on DrishtiMart", bn: "দৃষ্টিমার্টে আপনার দোকান তুলে ধরুন" },
    body: {
      en: "Partner shops can show their frames and doctor days to customers here. Collaborate with us.",
      bn: "পার্টনার দোকান এখানে গ্রাহকদের তাদের ফ্রেম ও ডাক্তার আসার দিন দেখাতে পারে। আমাদের সাথে সহযোগিতা করুন।",
    },
    cta: { en: "Collaborate with us", bn: "সহযোগিতা করুন" },
    path: "/partner/",
    icon: "store",
    tone: "from-emerald-500 to-teal-700 text-white",
  },
];

/** Short buying tips shown under the products. General, well-established advice only. */
export const martTips: { title: Bilingual; body: Bilingual }[] = [
  {
    title: { en: "Children's glasses", bn: "শিশুদের চশমা" },
    body: {
      en: "Choose polycarbonate lenses and a flexible frame: lighter, and much harder to break.",
      bn: "পলিকার্বোনেট লেন্স ও নমনীয় ফ্রেম বেছে নিন: হালকা, আর সহজে ভাঙে না।",
    },
  },
  {
    title: { en: "Sunglasses", bn: "সানগ্লাস" },
    body: {
      en: "Look for “UV400” or “100% UV protection”. A dark tint alone does not protect the eyes.",
      bn: "“UV400” বা “100% UV protection” লেখা দেখে কিনুন। শুধু গাঢ় রং চোখ রক্ষা করে না।",
    },
  },
  {
    title: { en: "Contact lenses", bn: "কন্টাক্ট লেন্স" },
    body: {
      en: "Buy only with a prescription, wash hands before touching them, and never sleep in them unless told to.",
      bn: "শুধু প্রেসক্রিপশন দিয়ে কিনুন, ধরার আগে হাত ধুন, আর বলা না থাকলে লেন্স পরে ঘুমাবেন না।",
    },
  },
  {
    title: { en: "Eye drops", bn: "চোখের ড্রপ" },
    body: {
      en: "Use medicine drops, especially steroids, only when a doctor prescribes them.",
      bn: "ওষুধের ড্রপ, বিশেষ করে স্টেরয়েড, শুধু চিকিৎসকের প্রেসক্রিপশনে ব্যবহার করুন।",
    },
  },
];

export const martAdStrings = {
  region: { en: "DrishtiNet notices", bn: "দৃষ্টিনেট বিজ্ঞপ্তি" },
  prev: { en: "Previous", bn: "আগেরটি" },
  next: { en: "Next", bn: "পরেরটি" },
  goTo: { en: "Show notice", bn: "বিজ্ঞপ্তি দেখুন" },
  sponsored: { en: "Sponsored", bn: "বিজ্ঞাপন" },
  tipsTitle: { en: "Know before you buy", bn: "কেনার আগে জেনে নিন" },
  factLead: { en: "Did you know?", bn: "আপনি কি জানেন?" },
  advertiseTitle: { en: "Advertise here", bn: "এখানে বিজ্ঞাপন দিন" },
  advertiseBody: {
    en: "Eye shops, lens makers and eye hospitals can reach families looking for eye care. Ask us about partner spots.",
    bn: "চশমার দোকান, লেন্স প্রস্তুতকারক ও চক্ষু হাসপাতাল চোখের যত্ন খুঁজছে এমন পরিবারের কাছে পৌঁছাতে পারে। পার্টনার স্পটের জন্য যোগাযোগ করুন।",
  },
  advertiseCta: { en: "Contact us", bn: "যোগাযোগ করুন" },
};
