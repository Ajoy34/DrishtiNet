/**
 * Public facts about eye care in Bangladesh, shown on the home page. Each one was checked
 * against its source on 2026-12-06. Only add a number with a source you have read.
 */
import type { Bilingual } from "@/lib/data/types";

export type Fact = { value: number; suffix?: Bilingual; label: Bilingual; source: { name: string; url: string } };

const cehj = {
  name: "Community Eye Health Journal (2022): national school eye-care initiative, Bangladesh",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9412108/",
};
const orbis = { name: "Orbis: Improving eye care in Bangladesh", url: "https://www.orbis.org/en/where-we-work/asia/bangladesh" };

export const facts: Fact[] = [
  {
    value: 1600,
    label: { en: "ophthalmologists for more than 160 million people", bn: "জন চক্ষু বিশেষজ্ঞ, ১৬ কোটির বেশি মানুষের জন্য" },
    source: orbis,
  },
  {
    value: 1.3,
    suffix: { en: " million", bn: " মিলিয়ন" },
    label: { en: "children with refractive errors: most can see clearly with glasses", bn: "শিশুর চোখে প্রতিসরণ ত্রুটি: বেশিরভাগই চশমায় পরিষ্কার দেখতে পারে" },
    source: cehj,
  },
  {
    value: 153000,
    label: { en: "children with low vision that timely care could prevent", bn: "শিশুর স্বল্পদৃষ্টি, যা সময়মতো চিকিৎসায় এড়ানো যায়" },
    source: cehj,
  },
  {
    value: 51200,
    label: { en: "children who are blind", bn: "শিশু দৃষ্টিহীন" },
    source: cehj,
  },
];

export const factSources = [orbis, cehj];
