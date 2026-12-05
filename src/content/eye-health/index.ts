/**
 * Eye-health articles (spec §4.4). Bodies live in ./<slug>.<locale>.mdx.
 * Every article stays a draft until a qualified eye doctor has reviewed it: then fill in
 * `reviewedBy` and `lastReviewed`, and set `status: "reviewed"`.
 */
import type { Bilingual } from "@/lib/data/types";

export const articleCategories = ["protection", "children", "conditions", "contact-lenses", "when-to-see-doctor"] as const;
export type ArticleCategory = (typeof articleCategories)[number];

export type Article = {
  slug: string;
  category: ArticleCategory;
  title: Bilingual;
  /** TODO (team): real author name. */
  author: string | null;
  /** Name and credentials of the reviewing doctor, e.g. "Dr. … , MBBS, FCPS (Ophthalmology)". */
  reviewedBy: string | null;
  /** ISO date of the last medical review. */
  lastReviewed: string | null;
  status: "draft" | "reviewed";
};

export const articles: Article[] = [
  {
    slug: "screen-time-eye-care",
    category: "protection",
    title: { bn: "স্ক্রিন ব্যবহার ও চোখের যত্ন", en: "Screen use and your eyes" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "sun-and-dust-protection",
    category: "protection",
    title: { bn: "রোদ ও ধুলাবালি থেকে চোখ রক্ষা", en: "Protecting your eyes from sun and dust" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "childrens-vision",
    category: "children",
    title: { bn: "শিশুদের চোখের যত্ন", en: "Looking after children's eyes" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "refractive-errors",
    category: "conditions",
    title: { bn: "চশমার পাওয়ার: দূরদৃষ্টি, ক্ষীণদৃষ্টি ও অ্যাস্টিগম্যাটিজম", en: "Refractive errors: short sight, long sight and astigmatism" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "cataract",
    category: "conditions",
    title: { bn: "ছানি (ক্যাটারাক্ট)", en: "Cataract" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "glaucoma",
    category: "conditions",
    title: { bn: "গ্লুকোমা", en: "Glaucoma" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "contact-lens-care",
    category: "contact-lenses",
    title: { bn: "কন্টাক্ট লেন্সের যত্ন", en: "Contact lens care" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
  {
    slug: "when-to-see-an-eye-doctor",
    category: "when-to-see-doctor",
    title: { bn: "কখন চোখের ডাক্তার দেখাবেন", en: "When to see an eye doctor" },
    author: null,
    reviewedBy: null,
    lastReviewed: null,
    status: "draft",
  },
];

export const findArticle = (slug: string) => articles.find((a) => a.slug === slug);
