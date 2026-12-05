/**
 * Browser reads and writes with the Firebase client SDK. Import this module lazily
 * (`await import("@/lib/data/client")`) so the Firestore SDK loads only when a page needs it.
 * Security comes from firestore.rules; the zod checks in the forms only give quick feedback.
 *
 * Reads use getDocsFromServer: plain getDocs answers from the (empty) local cache when offline,
 * which would show "no shops yet" instead of a connection error.
 */
import {
  addDoc,
  collection,
  doc,
  getDocsFromServer as getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { normaliseCamp, normaliseShop, normaliseTier, normaliseVisit } from "./normalise";
import type { Camp, DoctorVisit, FundingTier, Shop } from "./types";

/** Firestore keeps retrying when offline; give up after a while so the page can say so. */
function withTimeout<T>(promise: Promise<T>, ms = 15000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

let shopsPromise: Promise<Shop[]> | undefined;

/** Every approved shop (one request, cached for the page session). Fine for a network of a few thousand. */
export function fetchApprovedShops(): Promise<Shop[]> {
  shopsPromise ??= withTimeout(
    getDocs(query(collection(getClientDb(), "shops"), where("status", "==", "approved"), limit(2000))),
  )
    .then((snap) => snap.docs.map((d) => normaliseShop(d.id, d.data())))
    .catch((err) => {
      shopsPromise = undefined; // allow a retry
      throw err;
    });
  return shopsPromise;
}

export async function fetchShopBySlug(slug: string): Promise<Shop | null> {
  const shops = await fetchApprovedShops();
  return shops.find((s) => s.slug === slug) ?? null;
}

/** Upcoming visits at one shop, soonest first. */
export async function fetchUpcomingVisits(shopId: string, max = 10): Promise<DoctorVisit[]> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const snap = await withTimeout(
    getDocs(
      query(
        collection(getClientDb(), "shops", shopId, "doctorVisits"),
        where("date", ">=", Timestamp.fromDate(startOfToday)),
        orderBy("date"),
        limit(max),
      ),
    ),
  );
  return snap.docs.map((d) => normaliseVisit(d.id, shopId, d.data()));
}

/** Upcoming visits across the network: one small query per shop that offers doctor visits. */
export async function fetchAllUpcomingVisits(): Promise<{ shop: Shop; visit: DoctorVisit }[]> {
  const shops = (await fetchApprovedShops()).filter((s) => s.services.includes("doctor_visit"));
  const perShop = await Promise.all(
    shops.map(async (shop) => (await fetchUpcomingVisits(shop.id, 5).catch(() => [])).map((visit) => ({ shop, visit }))),
  );
  return perShop.flat().sort((a, b) => a.visit.date - b.visit.date);
}

let campsPromise: Promise<Camp[]> | undefined;

export function fetchCamps(): Promise<Camp[]> {
  campsPromise ??= withTimeout(getDocs(query(collection(getClientDb(), "camps"), orderBy("date", "desc"), limit(100))))
    .then((snap) => snap.docs.map((d) => normaliseCamp(d.id, d.data())))
    .catch((err) => {
      campsPromise = undefined;
      throw err;
    });
  return campsPromise;
}

export async function fetchFundingTiers(): Promise<FundingTier[]> {
  const snap = await withTimeout(getDocs(collection(getClientDb(), "fundingTiers")));
  return snap.docs.map((d) => normaliseTier(d.id, d.data())).sort((a, b) => a.order - b.order);
}

// ── Shop analytics: +1 on one counter (firestore.rules allows exactly that). ───────

export type StatKey = "views" | "calls" | "directions" | "appointments";

export async function bumpShopStat(shopId: string, key: StatKey): Promise<void> {
  await updateDoc(doc(getClientDb(), "shops", shopId), { [`stats.${key}`]: increment(1) });
}

// ── Form submissions. Field lists must match firestore.rules exactly. ────────────────

/** Drops undefined and empty-string optional fields (rules reject unknown or wrong-typed keys). */
function clean<T extends Record<string, unknown>>(data: T): Partial<T> {
  return Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined && v !== "")) as Partial<T>;
}

export async function submitAppointment(
  shopId: string,
  visitId: string,
  data: { userName: string; phone: string; note?: string; userUid?: string },
): Promise<void> {
  await withTimeout(
    addDoc(collection(getClientDb(), "shops", shopId, "doctorVisits", visitId, "appointments"), {
      ...clean(data),
      status: "requested",
      createdAt: serverTimestamp(),
    }),
  );
  await bumpShopStat(shopId, "appointments").catch(() => undefined); // analytics only
}

export async function submitCampRegistration(
  campId: string,
  data: { name: string; phone: string; ageGroup: string; area: string },
): Promise<void> {
  await withTimeout(
    addDoc(collection(getClientDb(), "camps", campId, "registrations"), {
      ...data,
      createdAt: serverTimestamp(),
    }),
  );
}

export async function submitFundingEnquiry(data: {
  name: string;
  email: string;
  message: string;
  org?: string;
  phone?: string;
  amountRange?: string;
}): Promise<void> {
  await withTimeout(
    addDoc(collection(getClientDb(), "fundingEnquiries"), { ...clean(data), createdAt: serverTimestamp() }),
  );
}

export type EnquiryTopic = "contact" | "device_pilot" | "camp_host" | "medicine";

export async function submitEnquiry(data: {
  topic: EnquiryTopic;
  name: string;
  phone: string;
  message: string;
  email?: string;
  org?: string;
  area?: string;
}): Promise<void> {
  await withTimeout(addDoc(collection(getClientDb(), "enquiries"), { ...clean(data), createdAt: serverTimestamp() }));
}

export async function submitShopApplication(data: {
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  division: string;
  district: string;
  services: string[];
  upazila?: string;
  tradeLicenceNo?: string;
  email?: string;
  doctorArrangement?: string;
  /** Required: the signed-in applicant (rules check it equals request.auth.uid). */
  applicantUid: string;
}): Promise<void> {
  await withTimeout(
    addDoc(collection(getClientDb(), "shopApplications"), {
      ...clean(data),
      status: "pending",
      createdAt: serverTimestamp(),
    }),
  );
}
