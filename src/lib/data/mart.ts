/**
 * DrishtiMart: the public shop (glasses, lenses, contact lenses, eye-care products, and
 * medicines on prescription). Browser-only; import lazily. No online payment: orders are
 * cash on delivery and confirmed by phone. Prescription medicines are only supplied after a
 * pharmacist checks the prescription (see the notice on the page).
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer as getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { toMillis } from "./normalise";
import type { Bilingual } from "./types";

const db = () => getClientDb();
type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export const martCategories = ["glasses", "lenses", "sunglasses", "contact_lenses", "eye_care", "medicine"] as const;
export type MartCategory = (typeof martCategories)[number];

export type MartItem = {
  id: string;
  name: Bilingual;
  category: MartCategory;
  description: Bilingual;
  price: number;
  /** Optional printed price, to show the saving. */
  mrp: number | null;
  images: string[];
  active: boolean;
  rxRequired: boolean;
  /** Placeholder listing: shown with a "Sample" badge until real products replace it. */
  isSample: boolean;
  order: number;
};

export function normaliseMartItem(id: string, r: Raw): MartItem {
  const category = str(r.category) as MartCategory;
  const mrp = num(r.mrp);
  return {
    id,
    name: { bn: str(r.nameBn) || str(r.nameEn), en: str(r.nameEn) || str(r.nameBn) },
    category: martCategories.includes(category) ? category : "eye_care",
    description: { bn: str(r.descriptionBn), en: str(r.descriptionEn) },
    price: num(r.price),
    mrp: mrp > 0 ? mrp : null,
    images: Array.isArray(r.images) ? r.images.filter((x): x is string => typeof x === "string") : [],
    active: r.active !== false,
    rxRequired: r.rxRequired === true || category === "medicine",
    isSample: r.isSample === true,
    order: num(r.order),
  };
}

export async function fetchMartItems(includeHidden = false): Promise<MartItem[]> {
  const snap = await getDocs(query(collection(db(), "martItems"), limit(1000)));
  return snap.docs
    .map((d) => normaliseMartItem(d.id, d.data()))
    .filter((i) => includeHidden || i.active)
    .sort((a, b) => a.order - b.order || a.name.en.localeCompare(b.name.en));
}

export type MartItemInput = {
  nameBn: string;
  nameEn: string;
  category: MartCategory;
  descriptionBn: string;
  descriptionEn: string;
  price: number;
  mrp: number | null;
  images: string[];
  active: boolean;
  rxRequired: boolean;
  isSample: boolean;
  order: number;
};

export async function saveMartItem(item: MartItemInput, id?: string): Promise<void> {
  const data = { ...item, updatedAt: serverTimestamp() };
  if (id) await setDoc(doc(db(), "martItems", id), data, { merge: true });
  else await addDoc(collection(db(), "martItems"), { ...data, createdAt: serverTimestamp() });
}

export async function deleteMartItem(id: string): Promise<void> {
  await deleteDoc(doc(db(), "martItems", id));
}

/**
 * A starter catalogue so the shop is not empty before real products are added. Every item is
 * marked isSample (shown with a "Sample" badge). Lens prices are the lowest of the public
 * Bangladesh price ranges on the glasses guide; the other prices are placeholders for the
 * DrishtiMart team to replace. No medicines are added: those need a licensed pharmacy partner.
 */
export const sampleCatalogue: MartItemInput[] = [
  { nameEn: "Kids' flexible frame with single-vision lenses", nameBn: "শিশুদের নমনীয় ফ্রেম ও সিঙ্গেল ভিশন লেন্স", category: "glasses", descriptionEn: "Bendable frame and impact-resistant lenses for school children.", descriptionBn: "স্কুলের শিশুদের জন্য বাঁকানো যায় এমন ফ্রেম ও সহজে না ভাঙা লেন্স।", price: 1200, mrp: 1500, images: [], active: true, rxRequired: false, isSample: true, order: 1 },
  { nameEn: "Blue-cut computer glasses", nameBn: "ব্লু কাট কম্পিউটার চশমা", category: "glasses", descriptionEn: "Single-vision blue-cut lenses with anti-reflective coating, in a light frame.", descriptionBn: "হালকা ফ্রেমে অ্যান্টি-রিফ্লেকটিভ কোটিংসহ সিঙ্গেল ভিশন ব্লু কাট লেন্স।", price: 1500, mrp: 1900, images: [], active: true, rxRequired: false, isSample: true, order: 2 },
  { nameEn: "Reading glasses (+1.00 to +3.00)", nameBn: "রিডিং গ্লাস (+১.০০ থেকে +৩.০০)", category: "glasses", descriptionEn: "Ready-made readers for close work. An eye test first is best.", descriptionBn: "কাছের কাজের জন্য তৈরি রিডিং গ্লাস। আগে চোখ পরীক্ষা করানো ভালো।", price: 450, mrp: 600, images: [], active: true, rxRequired: false, isSample: true, order: 3 },
  { nameEn: "Photochromic glasses", nameBn: "ফটোক্রোমিক চশমা", category: "glasses", descriptionEn: "Clear indoors, dark in the sun. With your prescription.", descriptionBn: "ঘরে স্বচ্ছ, রোদে কালো। আপনার পাওয়ারসহ।", price: 2500, mrp: 3000, images: [], active: true, rxRequired: false, isSample: true, order: 4 },
  { nameEn: "Progressive glasses", nameBn: "প্রগ্রেসিভ চশমা", category: "glasses", descriptionEn: "Distance and reading in one lens, with no line. Fitted at a partner shop.", descriptionBn: "এক লেন্সেই দূর ও পড়া, কোনো রেখা ছাড়া। পার্টনার দোকানে মাপ নিয়ে বানানো।", price: 4500, mrp: 5500, images: [], active: true, rxRequired: false, isSample: true, order: 5 },
  { nameEn: "Single-vision lenses 1.56 (pair)", nameBn: "সিঙ্গেল ভিশন লেন্স ১.৫৬ (জোড়া)", category: "lenses", descriptionEn: "Basic lenses for your own frame.", descriptionBn: "আপনার নিজের ফ্রেমের জন্য সাধারণ লেন্স।", price: 350, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 6 },
  { nameEn: "Blue-cut lenses (pair)", nameBn: "ব্লু কাট লেন্স (জোড়া)", category: "lenses", descriptionEn: "Blue-cut single-vision lenses for your own frame.", descriptionBn: "আপনার নিজের ফ্রেমের জন্য ব্লু কাট সিঙ্গেল ভিশন লেন্স।", price: 450, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 7 },
  { nameEn: "Polarised sunglasses", nameBn: "পোলারাইজড সানগ্লাস", category: "sunglasses", descriptionEn: "UV protection and less glare from roads and water.", descriptionBn: "ইউভি সুরক্ষা, রাস্তা ও পানির ঝলক কম।", price: 1200, mrp: 1600, images: [], active: true, rxRequired: false, isSample: true, order: 8 },
  { nameEn: "Monthly contact lenses (pair)", nameBn: "মাসিক কন্টাক্ট লেন্স (জোড়া)", category: "contact_lenses", descriptionEn: "Needs a contact lens prescription and fitting.", descriptionBn: "কন্টাক্ট লেন্সের প্রেসক্রিপশন ও ফিটিং দরকার।", price: 900, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 9 },
  { nameEn: "Contact lens solution (360 ml)", nameBn: "কন্টাক্ট লেন্স সলিউশন (৩৬০ মিলি)", category: "eye_care", descriptionEn: "For cleaning and storing soft lenses.", descriptionBn: "নরম লেন্স পরিষ্কার ও রাখার জন্য।", price: 650, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 10 },
  { nameEn: "Lens cleaning kit (spray + cloth)", nameBn: "লেন্স পরিষ্কারের কিট (স্প্রে + কাপড়)", category: "eye_care", descriptionEn: "Keeps glasses clear without scratches.", descriptionBn: "দাগ ছাড়া চশমা পরিষ্কার রাখে।", price: 150, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 11 },
  { nameEn: "Hard glasses case", nameBn: "শক্ত চশমার কেস", category: "eye_care", descriptionEn: "Protects glasses in a school bag.", descriptionBn: "স্কুলব্যাগে চশমা সুরক্ষিত রাখে।", price: 200, mrp: null, images: [], active: true, rxRequired: false, isSample: true, order: 12 },
];

export async function loadSampleCatalogue(): Promise<number> {
  const batch = writeBatch(db());
  sampleCatalogue.forEach((item, i) => batch.set(doc(db(), "martItems", `sample-${i + 1}`), { ...item, createdAt: serverTimestamp() }));
  await batch.commit();
  return sampleCatalogue.length;
}

// ── Orders ─────────────────────────────────────────────────────────────────

export type MartOrderItem = { itemId: string; name: string; qty: number; price: number };
export const martOrderStatuses = ["requested", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type MartOrderStatus = (typeof martOrderStatuses)[number];

export type MartOrder = {
  id: string;
  name: string;
  phone: string;
  district: string;
  address: string;
  note: string;
  prescriptionNote: string;
  items: MartOrderItem[];
  total: number;
  status: MartOrderStatus;
  createdAt: number | null;
};

export const martTotal = (items: MartOrderItem[]) => items.reduce((s, i) => s + i.qty * i.price, 0);

/** Prices and names come from the catalogue at order time, not from the cart. */
export async function placeMartOrder(input: {
  cart: Record<string, number>;
  name: string;
  phone: string;
  district: string;
  address: string;
  note?: string;
  prescriptionNote?: string;
  userUid?: string;
}): Promise<string> {
  const catalogue = await fetchMartItems();
  const items: MartOrderItem[] = Object.entries(input.cart).flatMap(([itemId, qty]) => {
    const it = catalogue.find((x) => x.id === itemId);
    return it && qty > 0 ? [{ itemId, name: it.name.en, qty: Math.min(Math.floor(qty), 99), price: it.price }] : [];
  });
  if (!items.length) throw new Error("empty-cart");
  const ref = await addDoc(collection(db(), "martOrders"), {
    name: input.name,
    phone: input.phone,
    district: input.district,
    address: input.address,
    items,
    total: martTotal(items),
    payment: "cod",
    status: "requested",
    ...(input.note ? { note: input.note } : {}),
    ...(input.prescriptionNote ? { prescriptionNote: input.prescriptionNote } : {}),
    ...(input.userUid ? { userUid: input.userUid } : {}),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fetchMartOrders(): Promise<MartOrder[]> {
  const snap = await getDocs(query(collection(db(), "martOrders"), limit(2000)));
  return snap.docs
    .map((d) => {
      const r = d.data();
      const status = str(r.status) as MartOrderStatus;
      return {
        id: d.id,
        name: str(r.name),
        phone: str(r.phone),
        district: str(r.district),
        address: str(r.address),
        note: str(r.note),
        prescriptionNote: str(r.prescriptionNote),
        items: (Array.isArray(r.items) ? r.items : []).map((x) => {
          const i = (x ?? {}) as Raw;
          return { itemId: str(i.itemId), name: str(i.name), qty: num(i.qty), price: num(i.price) };
        }),
        total: num(r.total),
        status: martOrderStatuses.includes(status) ? status : "requested",
        createdAt: toMillis(r.createdAt),
      };
    })
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function setMartOrderStatus(id: string, status: MartOrderStatus, adminUid: string): Promise<void> {
  await updateDoc(doc(db(), "martOrders", id), { status, updatedAt: serverTimestamp(), updatedBy: adminUid });
}
