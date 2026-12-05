/**
 * Photos used on the site. All are free under the Unsplash License (commercial use allowed,
 * hotlinking from images.unsplash.com is what Unsplash asks for) and are credited on the page.
 * They are ILLUSTRATIVE: none shows a DrishtiNet camp, shop or patient. Replace them with the
 * team's own photos (with consent) as soon as those exist.
 */
import type { Bilingual } from "@/lib/data/types";

export type Photo = {
  /** images.unsplash.com path, e.g. "photo-1638653051753-c51da9e9e338". */
  src: string;
  alt: Bilingual;
  credit: string;
  creditUrl: string;
  pageUrl: string;
};

const unsplash = (src: string, alt: Bilingual, credit: string, user: string, page: string): Photo => ({
  src,
  alt,
  credit,
  creditUrl: `https://unsplash.com/@${user}?utm_source=drishtinet&utm_medium=referral`,
  pageUrl: `https://unsplash.com/photos/${page}?utm_source=drishtinet&utm_medium=referral`,
});

export const photos = {
  childrenCumilla: unsplash(
    "photo-1638653051753-c51da9e9e338",
    { en: "A group of smiling children in Cumilla, Bangladesh", bn: "কুমিল্লার একদল হাসিমুখ শিশু" },
    "John. T",
    "shamstopu",
    "a-group-of-children-standing-next-to-each-other-Bo6tvxVPfJ0",
  ),
  boyGlasses: unsplash(
    "photo-1633028563717-66c812681b8e",
    { en: "A boy wearing glasses looking out of a window", bn: "চশমা পরা এক কিশোর জানালা দিয়ে তাকিয়ে আছে" },
    "mehrab zahedbeigi",
    "estoymhrb",
    "a-young-boy-wearing-glasses-looking-out-a-window-FwAD854FGG4",
  ),
  girlGlasses: unsplash(
    "photo-1593194777536-e155e6d100b2",
    { en: "A smiling girl wearing pink glasses", bn: "গোলাপি চশমা পরা হাসিমুখ এক শিশু" },
    "Zahra Amiri",
    "zahraamiri_",
    "girl-in-blue-and-white-shirt-wearing-pink-framed-eyeglasses-msgYbIh-1DA",
  ),
  boySmiling: unsplash(
    "photo-1669065941794-692d1a0f3bcc",
    { en: "A boy smiling, leaning on a wall", bn: "দেয়ালে হেলান দিয়ে হাসছে এক শিশু" },
    "mohammad samir",
    "mohammad_samir",
    "a-boy-smiling-and-leaning-on-a-stone-wall-VutSjEy9iO8",
  ),
  boyPortrait: unsplash(
    "photo-1615868167768-6fe2e8eaacd8",
    { en: "A boy in a white shirt smiling", bn: "সাদা শার্ট পরা হাসিমুখ এক শিশু" },
    "Shravan K Acharya",
    "shravankacharya",
    "boy-in-white-button-up-shirt-smiling-cuStP_i-xPg",
  ),
  eyeChart: unsplash(
    "photo-1705357311681-17449eb278d1",
    { en: "An eye chart on a wall", bn: "দেয়ালে চোখ পরীক্ষার চার্ট" },
    "Ondrej Supitar",
    "drewsonixx",
    "a-close-up-of-an-eye-chart-on-a-wall-jnRAF4U_V5A",
  ),
  eyeMachine: unsplash(
    "photo-1539036776273-021ec1d78bec",
    { en: "An eye-testing machine", bn: "চোখ পরীক্ষার যন্ত্র" },
    "@nicotitto",
    "nicotitto",
    "white-eye-testing-machine-aMmDIsdnUro",
  ),
  opticalShelves: unsplash(
    "photo-1788347101988-bf40abcbb2c7",
    { en: "Glasses on lit shelves in an optical shop", bn: "চশমার দোকানের তাকে সাজানো চশমা" },
    "Sabhyata Sahu",
    "sabbythefreeelf",
    "eyeglasses-displayed-on-optical-store-shelves-xGsOQcGFA9g",
  ),
  glassesRack: unsplash(
    "photo-1486250944723-86bca2b15b06",
    { en: "Colourful glasses on a rack", bn: "র‍্যাকে সাজানো রঙিন চশমা" },
    "Scott Van Daalen",
    "scottvd",
    "arranged-assorted-color-eyeglasses-on-rack-UsALNdok2m4",
  ),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/** Responsive Unsplash URL (cropped, compressed, WebP/AVIF where the browser supports it). */
export const photoUrl = (p: Photo, w: number, h?: number) =>
  `https://images.unsplash.com/${p.src}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ""}`;
