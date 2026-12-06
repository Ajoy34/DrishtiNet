/**
 * Eye-examination guide: which test, when it is needed, how it is done, where it is usually
 * available. General information in plain language. TODO (team): have an eye doctor review,
 * then set `reviewed` in src/app/[lang]/eye-tests/page.tsx.
 */
import type { Bilingual } from "@/lib/data/types";

/** Where a test is usually found in Bangladesh (a guide, not a rule). */
export type Availability = "shop" | "doctor" | "hospital";

export type EyeTest = {
  id: string;
  name: Bilingual;
  /** English device name, shown in brackets on the Bangla page too. */
  device: string;
  what: Bilingual;
  /** Who the test is best for. */
  who: Bilingual;
  when: Bilingual;
  how: Bilingual;
  availability: Availability[];
};

export type EyeTestGroup = { id: string; title: Bilingual; tests: EyeTest[] };

export const eyeTestGroups: EyeTestGroup[] = [
  {
    id: "vision",
    title: { en: "Measuring sight and glasses power", bn: "দৃষ্টিশক্তি ও চশমার পাওয়ার মাপা" },
    tests: [
      {
        id: "snellen",
        device: "Snellen chart",
        name: { en: "Vision chart", bn: "স্নেলেন চার্ট" },
        what: {
          en: "How clearly you see at a distance (visual acuity), for example 6/6.",
          bn: "দূরের জিনিস কতটা পরিষ্কার দেখেন (ভিজ্যুয়াল অ্যাকুইটি), যেমন ৬/৬।",
        },
        who: {
          en: "Everyone, from school-age children to older adults; drivers.",
          bn: "সবার জন্য: স্কুলপড়ুয়া শিশু থেকে বয়স্ক, এবং চালকদের।",
        },
        when: {
          en: "At every eye check: when distance looks blurry, for school children, and before driving tests.",
          bn: "প্রতিটি চোখ পরীক্ষায়: দূরের জিনিস ঝাপসা লাগলে, স্কুলের শিশুদের জন্য, এবং ড্রাইভিং পরীক্ষার আগে।",
        },
        how: {
          en: "You sit a set distance away, cover one eye, and read letters or symbols that get smaller line by line. Takes a minute or two and does not hurt.",
          bn: "নির্দিষ্ট দূরত্বে বসে এক চোখ ঢেকে লাইন ধরে ক্রমে ছোট হওয়া অক্ষর বা চিহ্ন পড়তে হয়। এক-দুই মিনিট লাগে, কোনো ব্যথা নেই।",
        },
        availability: ["shop", "doctor", "hospital"],
      },
      {
        id: "autorefractor",
        device: "Autorefractor",
        name: { en: "Computer eye test", bn: "অটোরিফ্র্যাক্টোমিটার (কম্পিউটারে চোখ পরীক্ষা)" },
        what: {
          en: "A quick first estimate of your glasses power (refractive error), measured by a machine.",
          bn: "মেশিনের মাধ্যমে চশমার পাওয়ারের (রিফ্র্যাক্টিভ এরর) একটি দ্রুত প্রাথমিক হিসাব।",
        },
        who: {
          en: "Children about 5 and older and adults who need glasses or a power check.",
          bn: "প্রায় ৫ বছরের বেশি বয়সী শিশু ও প্রাপ্তবয়স্ক, যাদের চশমা লাগে বা পাওয়ার যাচাই দরকার।",
        },
        when: {
          en: "Usually the first step when you need new glasses or your power may have changed.",
          bn: "নতুন চশমা লাগলে বা পাওয়ার বদলেছে মনে হলে সাধারণত প্রথম ধাপ।",
        },
        how: {
          en: "You rest your chin on the machine and look at a picture inside while it takes a reading in a few seconds. The result is a starting point; it is then checked with lenses.",
          bn: "মেশিনে থুতনি রেখে ভেতরের একটি ছবির দিকে তাকাতে হয়; কয়েক সেকেন্ডে মাপ নেওয়া হয়। এই ফল শুরুর হিসাব; পরে লেন্স দিয়ে মিলিয়ে দেখা হয়।",
        },
        availability: ["shop", "doctor", "hospital"],
      },
      {
        id: "phoropter",
        device: "Phoropter / trial lens set",
        name: { en: "Lens test (subjective refraction)", bn: "ফোরপ্টার ও ট্রায়াল লেন্স" },
        what: {
          en: "The final glasses power, chosen with your answers about which lens looks clearer.",
          bn: "চশমার চূড়ান্ত পাওয়ার, কোন লেন্সে বেশি পরিষ্কার দেখছেন সেই উত্তরের ভিত্তিতে।",
        },
        who: {
          en: "Older children and adults who can say which lens looks clearer.",
          bn: "বড় শিশু ও প্রাপ্তবয়স্ক, যারা বলতে পারেন কোন লেন্সে বেশি পরিষ্কার দেখছেন।",
        },
        when: {
          en: "Every time a prescription for glasses is written.",
          bn: "প্রতিবার চশমার প্রেসক্রিপশন লেখার সময়।",
        },
        how: {
          en: "Lenses are changed in front of your eyes and you are asked “better with one or two?”. There are no wrong answers; take your time.",
          bn: "চোখের সামনে লেন্স বদলে জিজ্ঞেস করা হয় “এক নম্বরে ভালো, না দুই নম্বরে?”। কোনো উত্তর ভুল নয়; সময় নিয়ে বলুন।",
        },
        availability: ["shop", "doctor", "hospital"],
      },
      {
        id: "retinoscope",
        device: "Retinoscope",
        name: { en: "Retinoscopy", bn: "রেটিনোস্কোপ" },
        what: {
          en: "Glasses power measured from the light reflected by the eye, without needing your answers.",
          bn: "চোখ থেকে ফিরে আসা আলো দেখে চশমার পাওয়ার মাপা, রোগীর উত্তর ছাড়াই।",
        },
        who: {
          en: "Babies, young children and anyone who cannot answer easily.",
          bn: "শিশু, ছোট বাচ্চা এবং যারা সহজে উত্তর দিতে পারেন না।",
        },
        when: {
          en: "When a child's glasses power is needed, often after eye drops that relax focusing for an accurate result.",
          bn: "শিশুর চশমার পাওয়ার জানতে হলে, সঠিক ফলের জন্য প্রায়ই ফোকাস শিথিল করার ড্রপ দেওয়ার পর।",
        },
        how: {
          en: "The examiner shines a small light into each eye from about an arm's length while you look at a distant target. Children sometimes get eye drops first.",
          bn: "রোগী দূরের কোনো লক্ষ্যের দিকে তাকিয়ে থাকেন, পরীক্ষক প্রায় এক হাত দূর থেকে প্রতিটি চোখে ছোট আলো ফেলেন। শিশুদের কখনো আগে চোখে ড্রপ দেওয়া হয়।",
        },
        availability: ["doctor", "hospital"],
      },
      {
        id: "lensmeter",
        device: "Lensmeter",
        name: { en: "Reading your old glasses", bn: "লেন্সমিটার" },
        what: {
          en: "The power of the glasses you already wear.",
          bn: "আপনার বর্তমান চশমার পাওয়ার।",
        },
        who: {
          en: "Anyone who already wears glasses.",
          bn: "যারা ইতিমধ্যে চশমা পরেন।",
        },
        when: {
          en: "When you bring your old glasses to compare with a new test, or to copy a lost prescription.",
          bn: "নতুন পরীক্ষার সঙ্গে মেলাতে পুরোনো চশমা নিয়ে এলে, বা হারানো প্রেসক্রিপশন জানতে।",
        },
        how: {
          en: "Your glasses are placed in the machine; you do not need to do anything.",
          bn: "চশমাটি মেশিনে রাখা হয়; আপনাকে কিছু করতে হয় না।",
        },
        availability: ["shop", "doctor", "hospital"],
      },
    ],
  },
  {
    id: "health",
    title: { en: "Checking the front and back of the eye", bn: "চোখের সামনের ও পেছনের অংশ পরীক্ষা" },
    tests: [
      {
        id: "slit-lamp",
        device: "Slit lamp",
        name: { en: "Slit-lamp microscope", bn: "স্লিট ল্যাম্প" },
        what: {
          en: "A magnified view of the eyelids, cornea, iris and lens: shows cataract, infection, injury or a foreign body.",
          bn: "চোখের পাতা, কর্নিয়া, আইরিস ও লেন্স বড় করে দেখা: ছানি, সংক্রমণ, আঘাত বা চোখে কিছু পড়লে ধরা পড়ে।",
        },
        who: {
          en: "Anyone with a red, painful or injured eye; older adults with cloudy vision.",
          bn: "চোখ লাল, ব্যথা বা আঘাত পাওয়া যে কেউ; ঝাপসা দৃষ্টির বয়স্ক মানুষ।",
        },
        when: {
          en: "Red or painful eye, something in the eye, suspected cataract, and before or after eye surgery.",
          bn: "চোখ লাল বা ব্যথা, চোখে কিছু পড়া, ছানির সন্দেহ, এবং চোখের অপারেশনের আগে-পরে।",
        },
        how: {
          en: "You rest your chin and forehead on the frame while the doctor looks through the microscope with a thin beam of light. Painless; the light can feel bright.",
          bn: "থুতনি ও কপাল ফ্রেমে রেখে বসতে হয়, চিকিৎসক সরু আলোর রশ্মি দিয়ে মাইক্রোস্কোপে দেখেন। ব্যথা নেই; আলো একটু উজ্জ্বল লাগতে পারে।",
        },
        availability: ["doctor", "hospital"],
      },
      {
        id: "ophthalmoscope",
        device: "Ophthalmoscope",
        name: { en: "Ophthalmoscopy", bn: "অপথ্যালমোস্কোপ" },
        what: {
          en: "The retina, optic nerve and blood vessels at the back of the eye.",
          bn: "চোখের পেছনের রেটিনা, অপটিক নার্ভ ও রক্তনালী।",
        },
        who: {
          en: "Adults with diabetes or high blood pressure; anyone having a full eye check.",
          bn: "ডায়াবেটিস বা উচ্চ রক্তচাপ আছে এমন প্রাপ্তবয়স্ক; পূর্ণাঙ্গ চোখ পরীক্ষা করাচ্ছেন এমন যে কেউ।",
        },
        when: {
          en: "Part of a full eye examination, and for headaches with vision problems, diabetes or high blood pressure.",
          bn: "পূর্ণাঙ্গ চোখ পরীক্ষার অংশ; এছাড়া দৃষ্টির সমস্যাসহ মাথাব্যথা, ডায়াবেটিস বা উচ্চ রক্তচাপে।",
        },
        how: {
          en: "The doctor looks into your pupil with a small hand-held light. Drops may be used to widen the pupil; vision can stay blurry for a few hours, so do not drive afterwards.",
          bn: "চিকিৎসক হাতে ধরা ছোট আলো দিয়ে মণির ভেতর দিয়ে দেখেন। মণি বড় করতে ড্রপ দেওয়া হতে পারে; কয়েক ঘণ্টা ঝাপসা লাগতে পারে, তাই পরে গাড়ি চালাবেন না।",
        },
        availability: ["doctor", "hospital"],
      },
      {
        id: "fundus-camera",
        device: "Fundus (retinal) camera",
        name: { en: "Retinal photo", bn: "ফান্ডাস ক্যামেরা" },
        what: {
          en: "A photo of the retina that can be stored and compared over time.",
          bn: "রেটিনার ছবি, যা সংরক্ষণ করে সময়ের সঙ্গে তুলনা করা যায়।",
        },
        who: {
          en: "People with diabetes or high blood pressure, and anyone with a retina problem.",
          bn: "ডায়াবেটিস বা উচ্চ রক্তচাপের রোগী, এবং রেটিনার সমস্যা আছে এমন যে কেউ।",
        },
        when: {
          en: "Once a year with diabetes, and whenever a doctor wants to compare the retina over time.",
          bn: "ডায়াবেটিস থাকলে বছরে একবার, এবং চিকিৎসক সময়ের সঙ্গে রেটিনা মিলিয়ে দেখতে চাইলে।",
        },
        how: {
          en: "You look into the camera and see a flash. It takes seconds; drops are sometimes used first. Screening research such as BD Eye-Doc works with images like these.",
          bn: "ক্যামেরার দিকে তাকালে একটি ফ্ল্যাশ জ্বলে। কয়েক সেকেন্ড লাগে; কখনো আগে ড্রপ দেওয়া হয়। BD Eye-Doc-এর মতো স্ক্রিনিং গবেষণা এ ধরনের ছবি নিয়েই কাজ করে।",
        },
        availability: ["hospital"],
      },
      {
        id: "oct",
        device: "OCT (optical coherence tomography)",
        name: { en: "OCT scan", bn: "ওসিটি স্ক্যান" },
        what: {
          en: "A detailed cross-section scan of the retina and optic nerve layers.",
          bn: "রেটিনা ও অপটিক নার্ভের স্তরগুলোর বিস্তারিত ক্রস-সেকশন স্ক্যান।",
        },
        who: {
          en: "Adults with macular, diabetic eye or glaucoma problems, when a doctor asks for it.",
          bn: "ম্যাকুলা, ডায়াবেটিসজনিত চোখের রোগ বা গ্লুকোমার রোগী, চিকিৎসক বললে।",
        },
        when: {
          en: "When a doctor needs detail on the retina or optic nerve, for example macular problems, diabetic eye disease or glaucoma.",
          bn: "রেটিনা বা অপটিক নার্ভের বিস্তারিত দরকার হলে, যেমন ম্যাকুলার সমস্যা, ডায়াবেটিসজনিত চোখের রোগ বা গ্লুকোমায়।",
        },
        how: {
          en: "Like a photo: you look at a light in the machine for a few seconds. Nothing touches the eye.",
          bn: "ছবি তোলার মতোই: কয়েক সেকেন্ড মেশিনের ভেতরের একটি আলোর দিকে তাকাতে হয়। চোখে কিছু লাগে না।",
        },
        availability: ["hospital"],
      },
    ],
  },
  {
    id: "pressure",
    title: { en: "Eye pressure and special tests", bn: "চোখের চাপ ও বিশেষ পরীক্ষা" },
    tests: [
      {
        id: "tonometer",
        device: "Tonometer",
        name: { en: "Eye pressure test", bn: "টোনোমিটার" },
        what: {
          en: "The pressure inside the eye (intraocular pressure), an important check for glaucoma.",
          bn: "চোখের ভেতরের চাপ (ইন্ট্রাওকুলার প্রেশার), গ্লুকোমা শনাক্তের গুরুত্বপূর্ণ পরীক্ষা।",
        },
        who: {
          en: "Adults over 40, families with glaucoma, long-term steroid users.",
          bn: "৪০ বছরের বেশি বয়সী, পরিবারে গ্লুকোমা থাকলে, দীর্ঘদিন স্টেরয়েড ব্যবহারকারী।",
        },
        when: {
          en: "At every full eye check from age 40, and at each glaucoma follow-up visit.",
          bn: "৪০ বছর বয়স থেকে প্রতিটি পূর্ণাঙ্গ চোখ পরীক্ষায়, এবং গ্লুকোমার প্রতিটি ফলো-আপে।",
        },
        how: {
          en: "Some machines blow a short puff of air at the eye; others touch it gently after numbing drops. Quick and not painful.",
          bn: "কিছু মেশিন চোখে হালকা বাতাসের ঝাপটা দেয়; অন্যগুলো অবশ করার ড্রপ দিয়ে আলতো স্পর্শ করে। দ্রুত হয়, ব্যথা নেই।",
        },
        availability: ["doctor", "hospital"],
      },
      {
        id: "perimeter",
        device: "Visual field analyser (perimeter)",
        name: { en: "Side-vision test", bn: "ভিজ্যুয়াল ফিল্ড অ্যানালাইজার (পেরিমিটার)" },
        what: {
          en: "How much you can see around you while looking straight ahead (peripheral vision).",
          bn: "সোজা তাকিয়ে থাকা অবস্থায় চারপাশের কতটুকু দেখতে পান (পেরিফেরাল ভিশন)।",
        },
        who: {
          en: "People with glaucoma or suspected glaucoma; some nerve conditions.",
          bn: "গ্লুকোমা বা গ্লুকোমার সন্দেহ আছে এমন রোগী; কিছু স্নায়ুর সমস্যায়।",
        },
        when: {
          en: "When glaucoma is suspected, at follow-ups as the doctor advises, and for some nerve or brain conditions that affect vision.",
          bn: "গ্লুকোমার সন্দেহ হলে, চিকিৎসকের পরামর্শমতো ফলো-আপে, এবং দৃষ্টির ওপর প্রভাব ফেলে এমন কিছু স্নায়ু বা মস্তিষ্কের সমস্যায়।",
        },
        how: {
          en: "You look at a centre point and press a button whenever you notice a small light at the side. One eye at a time, about 5–10 minutes each.",
          bn: "মাঝের একটি বিন্দুর দিকে তাকিয়ে থাকতে হয়, পাশে ছোট আলো দেখলেই বাটন চাপতে হয়। এক চোখ করে, প্রতিটিতে প্রায় ৫–১০ মিনিট।",
        },
        availability: ["hospital"],
      },
      {
        id: "keratometer",
        device: "Keratometer",
        name: { en: "Cornea curve test", bn: "কেরাটোমিটার" },
        what: {
          en: "The curve of the cornea (the clear front of the eye).",
          bn: "কর্নিয়ার (চোখের সামনের স্বচ্ছ অংশ) বাঁক বা বক্রতা।",
        },
        who: {
          en: "Contact-lens users, people with astigmatism, and before cataract or LASIK surgery.",
          bn: "কন্টাক্ট লেন্স ব্যবহারকারী, অ্যাস্টিগমাটিজম আছে এমন ব্যক্তি, এবং ছানি বা ল্যাসিক অপারেশনের আগে।",
        },
        when: {
          en: "Before fitting contact lenses, checking astigmatism, and before cataract or refractive surgery.",
          bn: "কন্টাক্ট লেন্স দেওয়ার আগে, অ্যাস্টিগমাটিজম যাচাইয়ে, এবং ছানি বা রিফ্র্যাক্টিভ সার্জারির আগে।",
        },
        how: {
          en: "You look into the machine for a few seconds while it measures. Nothing touches the eye.",
          bn: "কয়েক সেকেন্ড মেশিনের দিকে তাকালে মাপ নেওয়া হয়। চোখে কিছু লাগে না।",
        },
        availability: ["shop", "doctor", "hospital"],
      },
    ],
  },
];

/** General timing guide shown at the top of the page. */
export const whenToTest: Bilingual[] = [
  { en: "Children: an eye check before starting school, then as advised.", bn: "শিশু: স্কুলে ভর্তির আগে একবার চোখ পরীক্ষা, পরে পরামর্শমতো।" },
  { en: "Adults: an eye check every 1–2 years, or sooner if your sight changes.", bn: "প্রাপ্তবয়স্ক: প্রতি ১–২ বছরে একবার, দৃষ্টি বদলালে আগেই।" },
  { en: "Over 40: include an eye pressure check (glaucoma).", bn: "৪০ বছরের বেশি: চোখের চাপ (গ্লুকোমা) পরীক্ষা যোগ করুন।" },
  { en: "Diabetes: a retina check every year, even if you see well.", bn: "ডায়াবেটিস: ভালো দেখলেও প্রতি বছর রেটিনা পরীক্ষা।" },
  { en: "Go the same day for sudden loss of vision, eye injury, chemicals in the eye or severe pain.", bn: "হঠাৎ দৃষ্টি হারানো, চোখে আঘাত, রাসায়নিক পড়া বা তীব্র ব্যথায় সেদিনই যান।" },
];
