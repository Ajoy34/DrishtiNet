/**
 * Our publications. Add new ones to the list; the research page renders them in order.
 * Authors, abstract and key results for BD Eye-Doc were supplied by the first author (2026-12-06).
 */
export type Publication = {
  id: string;
  title: string;
  /** Empty until the team supplies the author list. */
  authors: string[];
  venue: string;
  venueShort: string;
  location: string;
  conferenceDates: string;
  /** ISO date the paper appeared in IEEE Xplore. */
  publishedOnline: string;
  year: number;
  doi: string;
  publisher: string;
  /** null until supplied: never paraphrase a paper we have not read. */
  abstract: string | null;
  /** Bangla translation of the abstract, shown on the Bangla page above the original. */
  abstractBn?: string;
  /** IEEE Xplore document page. */
  ieeeUrl?: string;
  /** Headline numbers from the abstract, shown as stat tiles. */
  keyResults?: { value: string; label: { en: string; bn: string } }[];
  featured: boolean;
};

export const publications: Publication[] = [
  {
    id: "bd-eye-doc",
    title:
      "BD Eye-Doc: When Computer Vision Meets Conversational AI for Scalable Eye Disease Screening in Bangladesh",
    authors: ["Ajoy Shutra Dhar", "Md Abu Sayeb Rayhan", "Mahmuda Khatun", "Bishwa Das"],
    venue:
      "2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN)",
    venueShort: "IEEE QPAIN 2026",
    location: "Chittagong, Bangladesh",
    conferenceDates: "16–18 April 2026",
    publishedOnline: "2026-06-11",
    year: 2026,
    doi: "10.1109/QPAIN69676.2026.11546216",
    publisher: "IEEE",
    abstract:
      "BD Eye-Doc, a new system that mixes computer vision with chatbots to help with eye disease screening in Bangladesh. With only one eye doctor for every 100,000 people, it's tough to get care. Our system uses fundus images and AI conversations to screen for diseases. We trained it on 16,140 images of 9 different conditions, handling the imbalance (5.68:1 ratio) with a combo of MobileNetV3 and EfficientNet, hitting 93.13 % accuracy and macro F1 of 0.938. Plus, it chats in English and Bengali using Llama 3.2, finishing consultations in under 2 seconds. This could really help people in remote areas, and it's all open-source.",
    abstractBn:
      "BD Eye-Doc একটি নতুন ব্যবস্থা, যা কম্পিউটার ভিশন ও চ্যাটবট একসঙ্গে ব্যবহার করে বাংলাদেশে চোখের রোগ স্ক্রিনিংয়ে সাহায্য করে। প্রতি ১,০০,০০০ মানুষের জন্য মাত্র একজন চক্ষু চিকিৎসক থাকায় চিকিৎসা পাওয়া কঠিন। আমাদের ব্যবস্থা ফান্ডাস (রেটিনার) ছবি ও এআই কথোপকথন দিয়ে রোগ স্ক্রিন করে। ৯ ধরনের অবস্থার ১৬,১৪০টি ছবিতে এটি প্রশিক্ষিত; ডেটার অসমতা (৫.৬৮:১ অনুপাত) সামলাতে MobileNetV3 ও EfficientNet একসঙ্গে ব্যবহার করে এটি ৯৩.১৩% নির্ভুলতা ও ০.৯৩৮ ম্যাক্রো F1 অর্জন করেছে। এছাড়া Llama 3.2 ব্যবহার করে এটি বাংলা ও ইংরেজিতে কথা বলে এবং ২ সেকেন্ডের কম সময়ে পরামর্শ শেষ করে। প্রত্যন্ত এলাকার মানুষের জন্য এটি বড় সহায়ক হতে পারে, এবং পুরোটাই ওপেন-সোর্স।",
    ieeeUrl: "https://ieeexplore.ieee.org/document/11546216",
    keyResults: [
      { value: "16,140", label: { en: "fundus images used for training", bn: "ফান্ডাস ছবি দিয়ে প্রশিক্ষণ" } },
      { value: "9", label: { en: "eye conditions screened", bn: "ধরনের চোখের অবস্থা শনাক্ত" } },
      { value: "93.13%", label: { en: "accuracy (macro F1 0.938)", bn: "নির্ভুলতা (ম্যাক্রো F1 ০.৯৩৮)" } },
      { value: "< 2 s", label: { en: "per chat consultation, in Bangla and English", bn: "প্রতি চ্যাট পরামর্শে, বাংলা ও ইংরেজিতে" } },
    ],
    featured: true,
  },
];

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
