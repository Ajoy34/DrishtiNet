/**
 * Dashboard reads and writes (browser, signed-in). Import lazily. Every write here is allowed
 * only for the right role by firestore.rules; the UI hides what a role cannot do.
 */
import {
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  type DocumentData,
  type Query,
  GeoPoint,
  getDocsFromServer as getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { geohashForLocation } from "geofire-common";
import { getClientDb } from "@/lib/firebase/client";
import { slugify, uniqueSlug } from "@/lib/slug";
import { normaliseCamp, normaliseShop, normaliseTier, normaliseVisit, toMillis } from "./normalise";
import type { Bilingual, Camp, CampService, DoctorVisit, Hours, Shop } from "./types";

const db = () => getClientDb();
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

// ── Shop owner ─────────────────────────────────────────────────────────────

export type ShopWithMeta = Shop & { status: string; stats: Record<string, number> };

function withMeta(id: string, raw: Raw): ShopWithMeta {
  const stats = (raw.stats && typeof raw.stats === "object" ? raw.stats : {}) as Record<string, number>;
  return { ...normaliseShop(id, raw), status: str(raw.status) || "pending", stats };
}

export async function fetchMyShops(uid: string): Promise<ShopWithMeta[]> {
  const snap = await getDocs(query(collection(db(), "shops"), where("ownerUid", "==", uid)));
  return snap.docs.map((d) => withMeta(d.id, d.data()));
}

export type ShopProfileInput = {
  nameBn: string;
  nameEn: string;
  description: string;
  phone: string | null;
  whatsapp: string | null;
  address: Bilingual;
  division: string;
  district: string;
  upazila: string;
  lat: number | null;
  lng: number | null;
  hours: Hours;
  services: string[];
  treatments: string[];
  priceRanges: Record<string, { min: number; max: number }>;
};

export async function updateShopProfile(shopId: string, p: ShopProfileInput): Promise<void> {
  const { lat, lng, ...rest } = p;
  const hasLocation = lat != null && lng != null;
  await updateDoc(doc(db(), "shops", shopId), {
    ...rest,
    location: hasLocation ? new GeoPoint(lat, lng) : null,
    geohash: hasLocation ? geohashForLocation([lat, lng]) : null,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchVisits(shopId: string, includePastDays = 30): Promise<DoctorVisit[]> {
  const from = startOfToday();
  from.setDate(from.getDate() - includePastDays);
  const snap = await getDocs(
    query(collection(db(), "shops", shopId, "doctorVisits"), where("date", ">=", Timestamp.fromDate(from)), orderBy("date"), limit(100)),
  );
  return snap.docs.map((d) => normaliseVisit(d.id, shopId, d.data()));
}

export type VisitInput = Omit<DoctorVisit, "id" | "shopId">;

/** Saves a visit and keeps the shop's denormalised `nextDoctorVisit` in step. */
export async function saveVisit(shopId: string, visit: VisitInput, visitId?: string): Promise<void> {
  const data = { ...visit, date: Timestamp.fromMillis(visit.date), updatedAt: serverTimestamp() };
  if (visitId) await setDoc(doc(db(), "shops", shopId, "doctorVisits", visitId), data);
  else await addDoc(collection(db(), "shops", shopId, "doctorVisits"), { ...data, createdAt: serverTimestamp() });
  await refreshNextVisit(shopId);
}

export async function deleteVisit(shopId: string, visitId: string): Promise<void> {
  await deleteDoc(doc(db(), "shops", shopId, "doctorVisits", visitId));
  await refreshNextVisit(shopId);
}

async function refreshNextVisit(shopId: string) {
  const snap = await getDocs(
    query(collection(db(), "shops", shopId, "doctorVisits"), where("date", ">=", Timestamp.fromDate(startOfToday())), orderBy("date"), limit(1)),
  );
  await updateDoc(doc(db(), "shops", shopId), { nextDoctorVisit: snap.docs[0]?.data().date ?? null });
}

export type Appointment = {
  id: string;
  shopId: string;
  visitId: string;
  userName: string;
  phone: string;
  note: string;
  status: "requested" | "accepted" | "declined" | "completed";
  createdAt: number | null;
};

function normaliseAppointment(path: string, id: string, raw: Raw): Appointment {
  // path: shops/{shopId}/doctorVisits/{visitId}/appointments/{id}
  const parts = path.split("/");
  const status = str(raw.status);
  return {
    id,
    shopId: parts[1] ?? "",
    visitId: parts[3] ?? "",
    userName: str(raw.userName),
    phone: str(raw.phone),
    note: str(raw.note),
    status: (["accepted", "declined", "completed"].includes(status) ? status : "requested") as Appointment["status"],
    createdAt: toMillis(raw.createdAt),
  };
}

/** Appointment requests for an owner's visits (recent and upcoming). */
export async function fetchShopAppointments(shopId: string, visits: DoctorVisit[]): Promise<Appointment[]> {
  const lists = await Promise.all(
    visits.map(async (v) => {
      const snap = await getDocs(collection(db(), "shops", shopId, "doctorVisits", v.id, "appointments"));
      return snap.docs.map((d) => normaliseAppointment(d.ref.path, d.id, d.data()));
    }),
  );
  return lists.flat().sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function setAppointmentStatus(a: Appointment, status: Appointment["status"]): Promise<void> {
  await updateDoc(doc(db(), "shops", a.shopId, "doctorVisits", a.visitId, "appointments", a.id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ── Admin ──────────────────────────────────────────────────────────────────

export type Application = {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  division: string;
  district: string;
  upazila: string;
  services: string[];
  tradeLicenceNo: string;
  doctorArrangement: string;
  applicantUid: string;
  status: "pending" | "approved" | "rejected";
  shopId: string;
  createdAt: number | null;
};

export async function fetchApplications(): Promise<Application[]> {
  const snap = await getDocs(query(collection(db(), "shopApplications"), limit(500)));
  return snap.docs
    .map((d) => {
      const r = d.data();
      const status = str(r.status);
      return {
        id: d.id,
        shopName: str(r.shopName),
        ownerName: str(r.ownerName),
        phone: str(r.phone),
        email: str(r.email),
        address: str(r.address),
        division: str(r.division),
        district: str(r.district),
        upazila: str(r.upazila),
        services: Array.isArray(r.services) ? r.services.map(String) : [],
        tradeLicenceNo: str(r.tradeLicenceNo),
        doctorArrangement: str(r.doctorArrangement),
        applicantUid: str(r.applicantUid),
        status: (status === "approved" || status === "rejected" ? status : "pending") as Application["status"],
        shopId: str(r.shopId),
        createdAt: toMillis(r.createdAt),
      };
    })
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

/**
 * Approve: create the shop (approved, not yet verified), keep the trade licence private,
 * give the applicant the shop_owner role, and mark the application. One atomic batch.
 */
export async function approveApplication(app: Application, adminUid: string): Promise<string> {
  const taken = new Set((await getDocs(collection(db(), "shops"))).docs.map((d) => str(d.data().slug)));
  // Never downgrade an admin who applied for their own shop.
  const applicantRole = app.applicantUid ? str((await getDoc(doc(db(), "users", app.applicantUid))).data()?.role) : "";
  const slug = uniqueSlug(slugify(app.shopName) || `shop-${app.id.slice(0, 6).toLowerCase()}`, taken);
  const shopRef = doc(collection(db(), "shops"));
  const batch = writeBatch(db());
  batch.set(shopRef, {
    ownerUid: app.applicantUid,
    slug,
    nameEn: app.shopName,
    nameBn: app.shopName,
    description: "",
    phone: app.phone,
    whatsapp: app.phone,
    address: { en: app.address, bn: app.address },
    division: app.division,
    district: app.district,
    upazila: app.upazila,
    location: null,
    geohash: null,
    hours: {},
    services: app.services,
    treatments: [],
    priceRanges: {},
    photos: [],
    status: "approved",
    verified: false,
    isDemo: false,
    nextDoctorVisit: null,
    stats: { views: 0, calls: 0, directions: 0, appointments: 0 },
    applicationId: app.id,
    createdAt: serverTimestamp(),
  });
  if (app.tradeLicenceNo) batch.set(doc(db(), "shops", shopRef.id, "private", "details"), { tradeLicenceNo: app.tradeLicenceNo });
  if (app.applicantUid && applicantRole !== "admin") {
    batch.set(doc(db(), "users", app.applicantUid), { role: "shop_owner" }, { merge: true });
  }
  batch.update(doc(db(), "shopApplications", app.id), {
    status: "approved",
    shopId: shopRef.id,
    reviewedBy: adminUid,
    reviewedAt: serverTimestamp(),
  });
  await batch.commit();
  return shopRef.id;
}

export async function rejectApplication(app: Application, adminUid: string): Promise<void> {
  await updateDoc(doc(db(), "shopApplications", app.id), { status: "rejected", reviewedBy: adminUid, reviewedAt: serverTimestamp() });
}

export async function fetchAllShops(): Promise<ShopWithMeta[]> {
  const snap = await getDocs(query(collection(db(), "shops"), limit(2000)));
  return snap.docs.map((d) => withMeta(d.id, d.data()));
}

export async function setShopAdminFields(shopId: string, fields: { status?: string; verified?: boolean }): Promise<void> {
  await updateDoc(doc(db(), "shops", shopId), { ...fields, updatedAt: serverTimestamp() });
}

export async function fetchAllCamps(): Promise<Camp[]> {
  const snap = await getDocs(query(collection(db(), "camps"), orderBy("date", "desc"), limit(200)));
  return snap.docs.map((d) => normaliseCamp(d.id, d.data()));
}

export type CampInput = {
  titleBn: string;
  titleEn: string;
  date: number;
  addressBn: string;
  addressEn: string;
  lat: number | null;
  lng: number | null;
  partner: string;
  services: CampService[];
  capacity: number | null;
  registeredCount: number;
  status: Camp["status"];
  results: { screened?: number; glassesGiven?: number; referrals?: number } | null;
  photos: string[];
};

export async function saveCamp(input: CampInput, campId?: string): Promise<void> {
  const { lat, lng, ...rest } = input;
  const data = {
    ...rest,
    date: Timestamp.fromMillis(input.date),
    location: lat != null && lng != null ? new GeoPoint(lat, lng) : null,
    updatedAt: serverTimestamp(),
  };
  if (campId) await updateDoc(doc(db(), "camps", campId), data);
  else await addDoc(collection(db(), "camps"), { ...data, isDemo: false, createdAt: serverTimestamp() });
}

export async function deleteCamp(campId: string): Promise<void> {
  await deleteDoc(doc(db(), "camps", campId));
}

export type Row = Record<string, unknown> & { id: string; path: string; createdAt: number | null };

async function rows(q: Query<DocumentData>): Promise<Row[]> {
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ ...d.data(), id: d.id, path: d.ref.path, createdAt: toMillis(d.data().createdAt) }))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

/** Inboxes. Sorted in the browser so no extra indexes are needed. */
export const fetchAllAppointments = () => rows(query(collectionGroup(db(), "appointments"), limit(1000)));
export const fetchAllRegistrations = () => rows(query(collectionGroup(db(), "registrations"), limit(2000)));
export const fetchFundingEnquiries = () => rows(query(collection(db(), "fundingEnquiries"), limit(1000)));
export const fetchEnquiries = () => rows(query(collection(db(), "enquiries"), limit(1000)));

export type UserRow = { id: string; name: string; email: string; phone: string; role: string; createdAt: number | null };

export async function fetchUsers(): Promise<UserRow[]> {
  const snap = await getDocs(query(collection(db(), "users"), limit(2000)));
  return snap.docs
    .map((d) => {
      const r = d.data();
      return { id: d.id, name: str(r.name), email: str(r.email), phone: str(r.phone), role: str(r.role) || "user", createdAt: toMillis(r.createdAt) };
    })
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function setUserRole(uid: string, role: string): Promise<void> {
  await updateDoc(doc(db(), "users", uid), { role });
}

export async function fetchTiers() {
  const snap = await getDocs(collection(db(), "fundingTiers"));
  return snap.docs.map((d) => normaliseTier(d.id, d.data())).sort((a, b) => a.order - b.order);
}

export async function saveTier(t: { titleBn: string; titleEn: string; descriptionBn: string; descriptionEn: string; order: number }, id?: string) {
  if (id) await setDoc(doc(db(), "fundingTiers", id), t);
  else await addDoc(collection(db(), "fundingTiers"), t);
}

export async function deleteTier(id: string) {
  await deleteDoc(doc(db(), "fundingTiers", id));
}
