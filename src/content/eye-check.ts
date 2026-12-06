/**
 * Eye-problem helper: a short question flow that maps common symptoms to the conditions that
 * usually cause them, how soon to go, and which kind of eye professional to see.
 *
 * Rule-based on purpose: it runs in the browser, needs no API key, and every answer it can give
 * is written here where a doctor can review it. General information only, never a diagnosis.
 * TODO (team): have an eye doctor review, then set `reviewed` in src/app/[lang]/eye-check/page.tsx.
 */
import type { Bilingual } from "@/lib/data/types";

export type Age = "child" | "adult" | "over40";
export type Duration = "sudden" | "days" | "weeks";
export type Urgency = "emergency" | "soon" | "routine";
export type Specialist = "shop" | "ophthalmologist" | "retina" | "glaucoma" | "paediatric" | "emergency";

export type Option<T extends string = string> = { id: T; label: Bilingual };

export const ages: Option<Age>[] = [
  { id: "child", label: { en: "A child (under 16)", bn: "শিশু (১৬ বছরের কম)" } },
  { id: "adult", label: { en: "Adult, 16–39", bn: "প্রাপ্তবয়স্ক, ১৬–৩৯" } },
  { id: "over40", label: { en: "40 or older", bn: "৪০ বা তার বেশি" } },
];

/** Any of these means: go to an eye hospital today. */
export const redFlags: Option[] = [
  { id: "sudden_loss", label: { en: "Sudden loss or dimming of sight", bn: "হঠাৎ দৃষ্টি চলে যাওয়া বা কমে যাওয়া" } },
  { id: "injury", label: { en: "Eye injury, or something hit or went into the eye", bn: "চোখে আঘাত, বা কিছু লেগেছে/ঢুকেছে" } },
  { id: "chemical", label: { en: "Chemical, lime (chun), acid or cleaner in the eye", bn: "চোখে রাসায়নিক, চুন, এসিড বা ক্লিনার পড়েছে" } },
  { id: "pain_red", label: { en: "Severe eye pain with redness, headache or vomiting", bn: "লাল চোখে তীব্র ব্যথা, সঙ্গে মাথাব্যথা বা বমি" } },
  { id: "curtain", label: { en: "A curtain or shadow over vision, or a sudden shower of floaters and flashes", bn: "দৃষ্টির ওপর পর্দা বা ছায়া, বা হঠাৎ অনেক ভাসমান দাগ ও আলোর ঝলক" } },
  { id: "double_sudden", label: { en: "Sudden double vision, drooping eyelid or face weakness", bn: "হঠাৎ দুটো করে দেখা, চোখের পাতা ঝুলে পড়া বা মুখ অবশ লাগা" } },
  { id: "white_pupil", label: { en: "(Child) a white glow in the pupil in photos", bn: "(শিশু) ছবিতে চোখের মণিতে সাদা আভা" } },
];

export type SymptomId =
  | "blur_far"
  | "blur_near"
  | "close"
  | "headache"
  | "red"
  | "itchy"
  | "discharge"
  | "gritty"
  | "pain"
  | "light"
  | "cloudy"
  | "halos"
  | "floaters"
  | "side"
  | "double"
  | "squint"
  | "lump";

export const symptoms: Option<SymptomId>[] = [
  { id: "blur_far", label: { en: "Distance looks blurry (board, TV, faces)", bn: "দূরের জিনিস ঝাপসা (বোর্ড, টিভি, মুখ)" } },
  { id: "blur_near", label: { en: "Reading or phone text is blurry", bn: "পড়া বা মোবাইলের লেখা ঝাপসা" } },
  { id: "close", label: { en: "Holds books close, sits near the TV, screws up eyes", bn: "বই কাছে ধরে, টিভির কাছে বসে, চোখ কুঁচকে দেখে" } },
  { id: "headache", label: { en: "Headache or tired eyes after reading or screens", bn: "পড়া বা স্ক্রিন দেখার পর মাথাব্যথা বা চোখ ক্লান্ত" } },
  { id: "red", label: { en: "Red eye", bn: "চোখ লাল" } },
  { id: "itchy", label: { en: "Itchy, watery eyes", bn: "চোখ চুলকায়, পানি পড়ে" } },
  { id: "discharge", label: { en: "Sticky discharge, lids stuck in the morning", bn: "চোখে পিচুটি, সকালে পাতা লেগে থাকে" } },
  { id: "gritty", label: { en: "Dry, gritty or burning eyes", bn: "চোখ শুকনো, খচখচ বা জ্বালা করে" } },
  { id: "pain", label: { en: "Eye pain", bn: "চোখে ব্যথা" } },
  { id: "light", label: { en: "Light hurts the eyes", bn: "আলোতে চোখে কষ্ট হয়" } },
  { id: "cloudy", label: { en: "Cloudy or hazy vision, glare from lights at night", bn: "ঘোলা বা ঝাপসা দৃষ্টি, রাতে আলোয় চোখ ধাঁধায়" } },
  { id: "halos", label: { en: "Rainbow rings around lights", bn: "আলোর চারপাশে রংধনুর মতো বৃত্ত" } },
  { id: "floaters", label: { en: "Spots or threads floating in vision", bn: "চোখের সামনে দাগ বা সুতার মতো কিছু ভাসে" } },
  { id: "side", label: { en: "Bumping into things at the side, side vision less", bn: "পাশের জিনিসে ধাক্কা লাগে, পাশে কম দেখি" } },
  { id: "double", label: { en: "Double vision", bn: "এক জিনিস দুটো দেখি" } },
  { id: "squint", label: { en: "Eyes not straight (one turns in or out)", bn: "চোখ সোজা নয় (একটি ভেতরে বা বাইরে ঘোরে)" } },
  { id: "lump", label: { en: "Lump, swelling or boil on the eyelid", bn: "চোখের পাতায় গোটা, ফোলা বা ফোড়া" } },
];

export const durations: Option<Duration>[] = [
  { id: "sudden", label: { en: "Started today or suddenly", bn: "আজ বা হঠাৎ শুরু" } },
  { id: "days", label: { en: "A few days", bn: "কয়েক দিন ধরে" } },
  { id: "weeks", label: { en: "Weeks or longer", bn: "কয়েক সপ্তাহ বা তার বেশি" } },
];

export type RiskId = "diabetes" | "bp" | "glaucoma_family" | "contact_lens" | "glasses";
export const risks: Option<RiskId>[] = [
  { id: "diabetes", label: { en: "Diabetes", bn: "ডায়াবেটিস" } },
  { id: "bp", label: { en: "High blood pressure", bn: "উচ্চ রক্তচাপ" } },
  { id: "glaucoma_family", label: { en: "Glaucoma in the family", bn: "পরিবারে গ্লুকোমা" } },
  { id: "contact_lens", label: { en: "Wears contact lenses", bn: "কন্টাক্ট লেন্স পরি" } },
  { id: "glasses", label: { en: "Already wears glasses", bn: "আগে থেকেই চশমা পরি" } },
];

export type Condition = {
  id: string;
  name: Bilingual;
  about: Bilingual;
  /** Main symptoms: at least one must match. Worth 2 points each. */
  core: SymptomId[];
  /** Supporting symptoms, 1 point each. */
  extra?: SymptomId[];
  /** Extra points from risk factors and age. */
  boost?: Partial<Record<RiskId | Age, number>>;
  /** Shown only for these age groups. */
  ages?: Age[];
  /** Shown from risk factors alone, without a matching symptom (e.g. yearly diabetes check). */
  riskOnly?: RiskId[];
  urgency: Urgency;
  specialist: Specialist;
  /** Different advice for children. */
  child?: { urgency: Urgency; specialist: Specialist };
  /** Test ids from src/content/eye-tests.ts. */
  tests: string[];
  tip?: Bilingual;
};

export const conditions: Condition[] = [
  {
    id: "myopia",
    name: { en: "Short sight (myopia)", bn: "দূরের দৃষ্টি কমে যাওয়া (মায়োপিয়া)" },
    about: {
      en: "Near things are clear but distant things look blurry. Very common in school children; glasses correct it.",
      bn: "কাছের জিনিস পরিষ্কার, কিন্তু দূরের জিনিস ঝাপসা। স্কুলপড়ুয়া শিশুদের মধ্যে খুব সাধারণ; চশমায় ঠিক হয়।",
    },
    core: ["blur_far", "close"],
    extra: ["headache"],
    boost: { child: 1 },
    urgency: "routine",
    specialist: "shop",
    child: { urgency: "routine", specialist: "paediatric" },
    tests: ["snellen", "autorefractor", "phoropter", "retinoscope"],
    tip: {
      en: "A child's first glasses are best prescribed after a full check by an eye doctor, often with eye drops.",
      bn: "শিশুর প্রথম চশমা চক্ষু চিকিৎসকের পূর্ণাঙ্গ পরীক্ষার পর (প্রায়ই ড্রপ দিয়ে) নেওয়াই ভালো।",
    },
  },
  {
    id: "presbyopia",
    name: { en: "Age-related near blur (presbyopia)", bn: "বয়সজনিত কাছের দৃষ্টি কমা (চালশে)" },
    about: {
      en: "From about 40, the eye's lens focuses less well up close, so reading and phones get harder. Reading or bifocal/progressive glasses help.",
      bn: "প্রায় ৪০ বছর থেকে চোখের লেন্স কাছে কম ফোকাস করে, তাই পড়া ও মোবাইল দেখা কঠিন হয়। রিডিং, বাইফোকাল বা প্রগ্রেসিভ চশমা কাজে দেয়।",
    },
    core: ["blur_near"],
    extra: ["headache"],
    ages: ["over40"],
    urgency: "routine",
    specialist: "shop",
    tests: ["snellen", "phoropter", "lensmeter"],
  },
  {
    id: "hyperopia",
    name: { en: "Long sight or astigmatism", bn: "দূরদৃষ্টি বা অ্যাস্টিগমাটিজম" },
    about: {
      en: "The eye has to work harder to focus, so close work blurs or causes headaches; astigmatism can blur at every distance. Glasses correct both.",
      bn: "ফোকাস করতে চোখকে বেশি কষ্ট করতে হয়, তাই কাছের কাজে ঝাপসা লাগে বা মাথাব্যথা হয়; অ্যাস্টিগমাটিজমে সব দূরত্বে ঝাপসা লাগতে পারে। দুটোই চশমায় ঠিক হয়।",
    },
    core: ["blur_near", "headache"],
    extra: ["blur_far", "close"],
    ages: ["child", "adult"],
    urgency: "routine",
    specialist: "shop",
    child: { urgency: "routine", specialist: "paediatric" },
    tests: ["autorefractor", "phoropter", "keratometer", "retinoscope"],
  },
  {
    id: "strain",
    name: { en: "Eye strain and dry eye", bn: "চোখের ক্লান্তি ও শুষ্ক চোখ" },
    about: {
      en: "Long screen or reading time, dust, heat and fans dry the eyes, making them gritty, burning and tired. Often eased by breaks and correct glasses.",
      bn: "দীর্ঘ সময় স্ক্রিন বা পড়া, ধুলা, গরম ও ফ্যানের বাতাসে চোখ শুকিয়ে খচখচ, জ্বালা ও ক্লান্তি হয়। বিরতি ও সঠিক চশমায় প্রায়ই আরাম মেলে।",
    },
    core: ["gritty", "headache"],
    extra: ["red", "blur_near"],
    boost: { contact_lens: 1 },
    urgency: "routine",
    specialist: "shop",
    tests: ["snellen", "phoropter", "slit-lamp"],
    tip: {
      en: "20-20-20: every 20 minutes on a screen, look at something 20 feet (6 m) away for 20 seconds.",
      bn: "২০-২০-২০: স্ক্রিনে প্রতি ২০ মিনিট পর ২০ ফুট (৬ মিটার) দূরের কিছুর দিকে ২০ সেকেন্ড তাকান।",
    },
  },
  {
    id: "allergy",
    name: { en: "Eye allergy", bn: "চোখের অ্যালার্জি" },
    about: {
      en: "Itchy, watery, often both eyes, sometimes with sneezing. Dust, pollen and smoke are common triggers.",
      bn: "চুলকানি ও পানি পড়া, প্রায়ই দুই চোখে, কখনো হাঁচির সঙ্গে। ধুলা, ফুলের রেণু ও ধোঁয়া সাধারণ কারণ।",
    },
    core: ["itchy"],
    extra: ["red", "gritty"],
    urgency: "routine",
    specialist: "ophthalmologist",
    tests: ["slit-lamp"],
    tip: {
      en: "Do not use steroid eye drops from a pharmacy without a doctor's prescription: they can cause glaucoma and cataract.",
      bn: "চিকিৎসকের প্রেসক্রিপশন ছাড়া ফার্মেসি থেকে স্টেরয়েড চোখের ড্রপ ব্যবহার করবেন না: এতে গ্লুকোমা ও ছানি হতে পারে।",
    },
  },
  {
    id: "conjunctivitis",
    name: { en: "Conjunctivitis (“chokh otha”)", bn: "কনজাংটিভাইটিস (চোখ ওঠা)" },
    about: {
      en: "Red eye with discharge, often spreading in families and schools. Many cases are mild, but an eye doctor should check a red eye that is painful or not improving.",
      bn: "পিচুটিসহ লাল চোখ, প্রায়ই পরিবারে ও স্কুলে ছড়ায়। বেশিরভাগই হালকা, তবে ব্যথাযুক্ত বা না সারা লাল চোখ চক্ষু চিকিৎসককে দেখানো উচিত।",
    },
    core: ["discharge", "red"],
    extra: ["itchy", "gritty"],
    urgency: "soon",
    specialist: "ophthalmologist",
    tests: ["slit-lamp"],
    tip: {
      en: "Wash hands often, do not share towels or pillows, and avoid steroid drops unless a doctor prescribes them.",
      bn: "বারবার হাত ধুন, তোয়ালে বা বালিশ ভাগ করবেন না, এবং চিকিৎসক না বললে স্টেরয়েড ড্রপ দেবেন না।",
    },
  },
  {
    id: "keratitis",
    name: { en: "Corneal infection or ulcer", bn: "কর্নিয়ার সংক্রমণ বা ঘা" },
    about: {
      en: "Pain, light sensitivity and a red eye, especially after a scratch from rice husk, leaves or a contact lens, can mean an infection of the cornea. It needs treatment quickly to protect sight.",
      bn: "ব্যথা, আলোয় কষ্ট ও লাল চোখ, বিশেষ করে ধানের তুষ, পাতা বা কন্টাক্ট লেন্সে আঁচড়ের পর, কর্নিয়ার সংক্রমণ হতে পারে। দৃষ্টি বাঁচাতে দ্রুত চিকিৎসা দরকার।",
    },
    core: ["pain", "light"],
    extra: ["red", "discharge"],
    boost: { contact_lens: 2 },
    urgency: "emergency",
    specialist: "emergency",
    tests: ["slit-lamp"],
  },
  {
    id: "stye",
    name: { en: "Stye or chalazion", bn: "অঞ্জনি বা চোখের পাতায় গোটা" },
    about: {
      en: "A tender or painless lump on the eyelid from a blocked oil gland. Most settle in one to two weeks.",
      bn: "চোখের পাতার তেল-গ্রন্থি বন্ধ হয়ে ব্যথাযুক্ত বা ব্যথাহীন গোটা। বেশিরভাগ এক-দুই সপ্তাহে সেরে যায়।",
    },
    core: ["lump"],
    extra: ["red", "pain"],
    urgency: "routine",
    specialist: "ophthalmologist",
    tests: ["slit-lamp"],
    tip: {
      en: "Do not squeeze it. See an eye doctor if it grows, spreads redness to the face, or lasts more than two weeks.",
      bn: "চাপ দিয়ে ফাটাবেন না। বড় হলে, মুখে লালচে ছড়ালে, বা দুই সপ্তাহের বেশি থাকলে চক্ষু চিকিৎসক দেখান।",
    },
  },
  {
    id: "cataract",
    name: { en: "Cataract", bn: "ছানি" },
    about: {
      en: "The eye's lens slowly turns cloudy, making vision hazy with glare at night. Common after 50; a short operation restores sight.",
      bn: "চোখের লেন্স ধীরে ধীরে ঘোলা হয়ে দৃষ্টি ঝাপসা করে, রাতে আলোয় চোখ ধাঁধায়। ৫০-এর পর সাধারণ; ছোট অপারেশনে দৃষ্টি ফেরে।",
    },
    core: ["cloudy"],
    extra: ["blur_far", "halos"],
    boost: { over40: 2, diabetes: 1 },
    urgency: "routine",
    specialist: "ophthalmologist",
    child: { urgency: "soon", specialist: "paediatric" },
    tests: ["snellen", "slit-lamp", "ophthalmoscope"],
  },
  {
    id: "glaucoma",
    name: { en: "Glaucoma", bn: "গ্লুকোমা" },
    about: {
      en: "Damage to the optic nerve, often from high eye pressure. Side vision is lost slowly and without pain, so it is found late unless eyes are checked.",
      bn: "অপটিক নার্ভের ক্ষতি, প্রায়ই চোখের চাপ বেশি থাকায়। পাশের দৃষ্টি ধীরে ও ব্যথাহীনভাবে কমে, তাই পরীক্ষা না করলে দেরিতে ধরা পড়ে।",
    },
    core: ["side", "halos"],
    extra: ["headache", "blur_far"],
    boost: { glaucoma_family: 2, over40: 1 },
    riskOnly: ["glaucoma_family"],
    urgency: "soon",
    specialist: "glaucoma",
    tests: ["tonometer", "perimeter", "oct"],
    tip: {
      en: "Lost side vision cannot come back, but treatment stops it getting worse. Over 40 or with glaucoma in the family, have your eye pressure checked.",
      bn: "হারানো পাশের দৃষ্টি ফেরে না, তবে চিকিৎসায় আর খারাপ হওয়া থামে। ৪০-এর বেশি বয়স বা পরিবারে গ্লুকোমা থাকলে চোখের চাপ মাপান।",
    },
  },
  {
    id: "retinopathy",
    name: { en: "Diabetes or blood-pressure eye disease", bn: "ডায়াবেটিস বা উচ্চ রক্তচাপজনিত চোখের রোগ" },
    about: {
      en: "High sugar or blood pressure damages the retina's small blood vessels. It may cause no symptoms until late, so a yearly retina check matters.",
      bn: "বেশি সুগার বা রক্তচাপ রেটিনার ছোট রক্তনালী নষ্ট করে। শেষ পর্যায় পর্যন্ত কোনো লক্ষণ না-ও থাকতে পারে, তাই প্রতি বছর রেটিনা পরীক্ষা জরুরি।",
    },
    core: ["blur_far", "blur_near", "floaters", "cloudy"],
    boost: { diabetes: 2, bp: 1 },
    riskOnly: ["diabetes", "bp"],
    ages: ["adult", "over40"],
    urgency: "routine",
    specialist: "retina",
    tests: ["fundus-camera", "ophthalmoscope", "oct"],
  },
  {
    id: "floaters",
    name: { en: "Floaters", bn: "ভাসমান দাগ (ফ্লোটার)" },
    about: {
      en: "Small spots or threads that drift across vision, common with age and short sight. New floaters, especially with flashes, should be checked to rule out a retinal tear.",
      bn: "চোখের সামনে ভেসে বেড়ানো ছোট দাগ বা সুতা, বয়স ও মায়োপিয়ায় সাধারণ। নতুন ফ্লোটার, বিশেষ করে আলোর ঝলকসহ, রেটিনা ছিঁড়ে যাওয়া নয় তা নিশ্চিত করতে দেখানো উচিত।",
    },
    core: ["floaters"],
    boost: { over40: 1 },
    urgency: "soon",
    specialist: "retina",
    tests: ["ophthalmoscope", "slit-lamp", "oct"],
  },
  {
    id: "squint",
    name: { en: "Squint or lazy eye", bn: "ট্যারা চোখ বা অলস চোখ (অ্যামব্লায়োপিয়া)" },
    about: {
      en: "When an eye turns or sees less, the brain can stop using it. Treated early in childhood (glasses, patching), sight can be saved.",
      bn: "চোখ ঘুরে গেলে বা কম দেখলে মস্তিষ্ক সেই চোখ ব্যবহার বন্ধ করে দিতে পারে। শৈশবে দ্রুত চিকিৎসায় (চশমা, প্যাচ) দৃষ্টি বাঁচানো যায়।",
    },
    core: ["squint", "double"],
    extra: ["close", "blur_far"],
    ages: ["child"],
    urgency: "soon",
    specialist: "paediatric",
    tests: ["retinoscope", "snellen"],
  },
  {
    id: "double_adult",
    name: { en: "Double vision or a turned eye in adults", bn: "প্রাপ্তবয়স্কের দুটো করে দেখা বা চোখ ঘুরে যাওয়া" },
    about: {
      en: "Can come from eye muscles, nerves, diabetes, thyroid or uncorrected glasses. New double vision needs a doctor soon, and the same day if it is sudden.",
      bn: "চোখের পেশি, স্নায়ু, ডায়াবেটিস, থাইরয়েড বা ভুল চশমা থেকে হতে পারে। নতুন করে দুটো দেখলে দ্রুত, আর হঠাৎ হলে সেদিনই চিকিৎসক দেখান।",
    },
    core: ["double", "squint"],
    boost: { diabetes: 1, bp: 1 },
    ages: ["adult", "over40"],
    urgency: "soon",
    specialist: "ophthalmologist",
    tests: ["snellen", "phoropter"],
  },
];

export const specialists: Record<Specialist, { name: Bilingual; where: Bilingual }> = {
  shop: {
    name: { en: "Eye test at an optical shop (optometrist)", bn: "চশমার দোকানে চোখ পরীক্ষা (অপটোমেট্রিস্ট)" },
    where: { en: "A partner eye shop near you, or a shop on a doctor-visit day.", bn: "কাছের পার্টনার চশমার দোকান, বা ডাক্তার আসার দিনে দোকানে।" },
  },
  ophthalmologist: {
    name: { en: "Eye doctor (ophthalmologist, chokkhu bisheshoggo)", bn: "চক্ষু বিশেষজ্ঞ (অফথালমোলজিস্ট)" },
    where: { en: "A visiting eye doctor at a shop, an eye clinic, or an eye hospital.", bn: "দোকানে আসা চক্ষু চিকিৎসক, চক্ষু ক্লিনিক বা চক্ষু হাসপাতাল।" },
  },
  retina: {
    name: { en: "Retina specialist", bn: "রেটিনা বিশেষজ্ঞ" },
    where: { en: "The retina clinic of an eye hospital. Start with any eye doctor if none is near.", bn: "চক্ষু হাসপাতালের রেটিনা বিভাগ। কাছে না থাকলে যেকোনো চক্ষু চিকিৎসক দিয়ে শুরু করুন।" },
  },
  glaucoma: {
    name: { en: "Glaucoma specialist", bn: "গ্লুকোমা বিশেষজ্ঞ" },
    where: { en: "The glaucoma clinic of an eye hospital. Start with any eye doctor if none is near.", bn: "চক্ষু হাসপাতালের গ্লুকোমা বিভাগ। কাছে না থাকলে যেকোনো চক্ষু চিকিৎসক দিয়ে শুরু করুন।" },
  },
  paediatric: {
    name: { en: "Children's eye doctor (paediatric ophthalmologist)", bn: "শিশু চক্ষু বিশেষজ্ঞ" },
    where: { en: "The children's eye department of an eye hospital, or an eye doctor who sees children.", bn: "চক্ষু হাসপাতালের শিশু বিভাগ, বা শিশুদের দেখেন এমন চক্ষু চিকিৎসক।" },
  },
  emergency: {
    name: { en: "Eye hospital emergency, today", bn: "আজই চক্ষু হাসপাতালের জরুরি বিভাগ" },
    where: { en: "The nearest eye hospital or medical college hospital. National emergency: 999.", bn: "নিকটতম চক্ষু হাসপাতাল বা মেডিকেল কলেজ হাসপাতাল। জাতীয় জরুরি সেবা: ৯৯৯।" },
  },
};

export const urgencyText: Record<Urgency, Bilingual> = {
  emergency: { en: "Go today", bn: "আজই যান" },
  soon: { en: "Within 1–3 days", bn: "১–৩ দিনের মধ্যে" },
  routine: { en: "Book a check in the next few weeks", bn: "আগামী কয়েক সপ্তাহের মধ্যে পরীক্ষা করান" },
};

/** Words used by the chat UI. */
export const ui = {
  hello: {
    en: "Hello! I can help you understand common eye problems and which eye doctor to see. I am not a doctor and this is not a diagnosis.",
    bn: "হ্যালো! চোখের সাধারণ সমস্যা ও কোন চক্ষু চিকিৎসক দেখাবেন তা বুঝতে আমি সাহায্য করতে পারি। আমি ডাক্তার নই, আর এটি রোগ নির্ণয় নয়।",
  },
  askAge: { en: "Who is this for?", bn: "কার জন্য জানতে চাইছেন?" },
  askFlags: { en: "First, is any of these happening now?", bn: "প্রথমে বলুন, এখন এর কোনোটি হচ্ছে কি?" },
  none: { en: "None of these", bn: "এর কোনোটি নয়" },
  askSymptoms: { en: "What do you notice? Choose all that apply.", bn: "কী সমস্যা হচ্ছে? যতগুলো মেলে সব বেছে নিন।" },
  askDuration: { en: "How long has it been?", bn: "কতদিন ধরে হচ্ছে?" },
  askRisks: { en: "Does any of these apply?", bn: "এর কোনোটি কি প্রযোজ্য?" },
  done: { en: "Done", bn: "হয়ে গেছে" },
  thinking: { en: "Thinking…", bn: "ভাবছি…" },
  emergencyTitle: { en: "Please go to an eye hospital today", bn: "অনুগ্রহ করে আজই চক্ষু হাসপাতালে যান" },
  emergencyBody: {
    en: "This can threaten sight and needs an eye doctor urgently. Do not wait for it to pass and do not put any drops or home remedies in the eye.",
    bn: "এতে দৃষ্টির ক্ষতি হতে পারে, দ্রুত চক্ষু চিকিৎসক দেখানো জরুরি। নিজে থেকে সারবে ভেবে অপেক্ষা করবেন না, চোখে কোনো ড্রপ বা ঘরোয়া কিছু দেবেন না।",
  },
  chemicalTip: {
    en: "Chemical in the eye: rinse it with plenty of clean water for at least 15 minutes right now, then go.",
    bn: "চোখে রাসায়নিক পড়লে: এখনই অন্তত ১৫ মিনিট প্রচুর পরিষ্কার পানি দিয়ে চোখ ধুয়ে তারপর যান।",
  },
  call999: { en: "Call 999", bn: "৯৯৯-এ কল করুন" },
  resultIntro: { en: "Here is what your answers commonly point to:", bn: "আপনার উত্তর অনুযায়ী সাধারণত যা হতে পারে:" },
  noMatch: {
    en: "I could not match your answers to a common problem. A full eye check at an eye shop or with an eye doctor is a good place to start.",
    bn: "আপনার উত্তর কোনো সাধারণ সমস্যার সঙ্গে মেলাতে পারিনি। চশমার দোকানে বা চক্ষু চিকিৎসকের কাছে একটি পূর্ণাঙ্গ চোখ পরীক্ষা দিয়ে শুরু করুন।",
  },
  suddenNote: {
    en: "Because it started suddenly, see an eye doctor soon. If it is getting worse, go today.",
    bn: "হঠাৎ শুরু হয়েছে বলে দ্রুত চক্ষু চিকিৎসক দেখান। বাড়তে থাকলে আজই যান।",
  },
  howSoon: { en: "How soon", bn: "কত দ্রুত" },
  whoToSee: { en: "Who to see", bn: "কাকে দেখাবেন" },
  tests: { en: "Tests you may have", bn: "যে পরীক্ষা হতে পারে" },
  tip: { en: "Good to know", bn: "জেনে রাখুন" },
  findNear: { en: "Eye shops, doctors and hospitals near me", bn: "আমার কাছের চশমার দোকান, চিকিৎসক ও হাসপাতাল" },
  doctorVisits: { en: "Doctor visit schedule", bn: "ডাক্তারের সময়সূচি" },
  restart: { en: "Start again", bn: "আবার শুরু করুন" },
  edit: { en: "Change", bn: "বদলান" },
  privacy: { en: "Your answers stay on this device. Nothing is sent or saved.", bn: "আপনার উত্তর এই ডিভাইসেই থাকে। কিছুই পাঠানো বা সংরক্ষণ করা হয় না।" },
} satisfies Record<string, Bilingual>;

export type Answers = { age: Age; symptoms: SymptomId[]; duration: Duration; risks: RiskId[] };
export type Match = { condition: Condition; score: number; urgency: Urgency; specialist: Specialist };

const rank: Record<Urgency, number> = { routine: 0, soon: 1, emergency: 2 };
export const worst = (a: Urgency, b: Urgency): Urgency => (rank[a] >= rank[b] ? a : b);

/** Score every condition against the answers; best first, at most `limit`. */
export function assess(a: Answers, limit = 3): Match[] {
  const has = new Set<string>(a.symptoms);
  const risk = new Set<string>(a.risks);
  const sudden = a.duration === "sudden";
  const out: Match[] = [];
  for (const c of conditions) {
    if (c.ages && !c.ages.includes(a.age)) continue;
    const coreHits = c.core.filter((s) => has.has(s)).length;
    const fromRisk = coreHits === 0 && (c.riskOnly ?? []).some((r) => risk.has(r));
    if (coreHits === 0 && !fromRisk) continue;
    let score = coreHits * 2 + (c.extra ?? []).filter((s) => has.has(s)).length;
    for (const [k, v] of Object.entries(c.boost ?? {})) if (risk.has(k) || a.age === k) score += v ?? 0;
    const base = a.age === "child" && c.child ? c.child : { urgency: c.urgency, specialist: c.specialist };
    let urgency = base.urgency;
    if (fromRisk) urgency = "routine";
    else if (coreHits > 0 && sudden) urgency = worst(urgency, "soon");
    out.push({ condition: c, score: fromRisk ? Math.min(score, 1.5) : score, urgency, specialist: base.specialist });
  }
  return out.sort((x, y) => y.score - x.score || rank[y.urgency] - rank[x.urgency]).slice(0, limit);
}

/** Words used by the AI chat (src/components/guides/eye-chat-ai.tsx). */
export const aiUi = {
  tabAi: { en: "Ask in your own words (AI)", bn: "নিজের ভাষায় জিজ্ঞেস করুন (এআই)" },
  tabGuided: { en: "Guided questions", bn: "ধাপে ধাপে প্রশ্ন" },
  beta: { en: "Beta", bn: "পরীক্ষামূলক" },
  hello: {
    en: "Hello! Tell me what is happening with your eyes, in Bangla or English. I will explain common causes, how soon to go, and which eye doctor to see. I am an AI, not a doctor.",
    bn: "হ্যালো! আপনার চোখে কী হচ্ছে বাংলা বা ইংরেজিতে লিখুন। আমি সাধারণ কারণ, কত দ্রুত যাওয়া উচিত আর কোন চক্ষু চিকিৎসক দেখাবেন তা বুঝিয়ে বলব। আমি এআই, ডাক্তার নই।",
  },
  examples: {
    en: [
      "My eyes are red and itchy",
      "My child cannot read the school board",
      "I have diabetes. How often should I check my eyes?",
      "What does −2.50 on my prescription mean?",
    ],
    bn: [
      "আমার চোখ লাল আর চুলকায়",
      "আমার বাচ্চা স্কুলের বোর্ডের লেখা দেখতে পায় না",
      "আমার ডায়াবেটিস আছে, কতদিন পর পর চোখ দেখাব?",
      "প্রেসক্রিপশনে −২.৫০ মানে কী?",
    ],
  },
  placeholder: { en: "Type your eye problem…", bn: "চোখের সমস্যা লিখুন…" },
  send: { en: "Send", bn: "পাঠান" },
  you: { en: "You", bn: "আপনি" },
  limit: {
    en: "You have reached the question limit for this chat. Start again, or use the guided questions.",
    bn: "এই চ্যাটে প্রশ্নের সীমা শেষ। আবার শুরু করুন, অথবা ধাপে ধাপে প্রশ্ন ব্যবহার করুন।",
  },
  dangerTitle: { en: "This may be an emergency", bn: "এটি জরুরি হতে পারে" },
  dangerBody: {
    en: "Sudden loss of sight, an eye injury, chemicals in the eye, a curtain over vision or severe pain need an eye hospital today. For chemicals, rinse with clean water for 15 minutes first.",
    bn: "হঠাৎ দৃষ্টি চলে যাওয়া, চোখে আঘাত, রাসায়নিক পড়া, দৃষ্টির ওপর পর্দা বা তীব্র ব্যথায় আজই চক্ষু হাসপাতালে যান। রাসায়নিক পড়লে আগে ১৫ মিনিট পরিষ্কার পানি দিয়ে ধুয়ে নিন।",
  },
  notice: {
    en: "AI answers can be wrong and are not a diagnosis. What you type is sent to Google's Gemini service to get a reply and is not saved by DrishtiNet. Do not type your name, phone number or address.",
    bn: "এআই-এর উত্তর ভুল হতে পারে এবং এটি রোগ নির্ণয় নয়। উত্তর পেতে আপনার লেখা গুগলের Gemini সেবায় পাঠানো হয়; দৃষ্টিনেট তা সংরক্ষণ করে না। নাম, ফোন নম্বর বা ঠিকানা লিখবেন না।",
  },
  errors: {
    off: {
      en: "The AI chat is not available right now. Please use the guided questions.",
      bn: "এআই চ্যাট এখন চালু নেই। অনুগ্রহ করে ধাপে ধাপে প্রশ্ন ব্যবহার করুন।",
    },
    quota: {
      en: "Too many people are using the AI chat right now. Please try again in a minute, or use the guided questions.",
      bn: "এখন অনেকে এআই চ্যাট ব্যবহার করছেন। এক মিনিট পর আবার চেষ্টা করুন, অথবা ধাপে ধাপে প্রশ্ন ব্যবহার করুন।",
    },
    blocked: {
      en: "I could not answer that. Please rephrase your question about your eyes.",
      bn: "এর উত্তর দিতে পারিনি। চোখ নিয়ে আপনার প্রশ্নটি অন্যভাবে লিখুন।",
    },
    network: {
      en: "No internet connection. Check your connection and try again.",
      bn: "ইন্টারনেট সংযোগ নেই। সংযোগ দেখে আবার চেষ্টা করুন।",
    },
    other: {
      en: "Something went wrong. Please try again, or use the guided questions.",
      bn: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন, অথবা ধাপে ধাপে প্রশ্ন ব্যবহার করুন।",
    },
  },
};
