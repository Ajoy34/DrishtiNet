/**
 * Seeds Firestore with reference data and 3 clearly-marked DEMO shops.
 *
 *   npm run seed                      → seed the emulator (default)
 *   npm run seed -- --remove-demo     → delete every shop with isDemo: true
 *   npm run seed -- --allow-production → required to write to a real project
 *
 * Delete the demo shops before launch.
 */
import { readFileSync } from "node:fs";
import { FieldValue, GeoPoint, Timestamp } from "firebase-admin/firestore";
import { geohashForLocation } from "geofire-common";
import { services, treatments } from "../src/config/catalog";
import { adminDb, usingEmulators } from "./firebase-admin";

const args = new Set(process.argv.slice(2));

if (!usingEmulators() && !args.has("--allow-production")) {
  console.error(
    "Refusing to run: FIRESTORE_EMULATOR_HOST is not set, so this would write to a REAL project.\n" +
      "Start the emulators (npm run emulators) or pass --allow-production if you really mean it.",
  );
  process.exit(1);
}

const db = adminDb();

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n: number) => {
  const d = new Date(Date.now() + n * DAY);
  d.setHours(10, 0, 0, 0);
  return Timestamp.fromDate(d);
};

const openHours = { open: "10:00", close: "21:00" };
const weekHours = {
  sat: openHours,
  sun: openHours,
  mon: openHours,
  tue: openHours,
  wed: openHours,
  thu: openHours,
  fri: { open: "15:00", close: "21:00" },
};

const placeholderDoctor = {
  name: "DEMO Doctor (placeholder)",
  qualification: "DEMO",
  bmdcRegNo: "DEMO-0000",
  specialty: "DEMO",
};

// +88010… is not an allocated Bangladeshi mobile prefix, so these numbers can never reach a real person.
const demoShops = [
  {
    id: "demo-dhanmondi",
    nameEn: "DEMO Dhanmondi Optical",
    nameBn: "ডেমো ধানমন্ডি অপটিক্যাল",
    division: "dhaka",
    district: "dhaka",
    upazila: "dhanmondi",
    addressEn: "DEMO address, Dhanmondi, Dhaka",
    addressBn: "ডেমো ঠিকানা, ধানমন্ডি, ঢাকা",
    lat: 23.7465,
    lng: 90.376,
    phone: "+8801000000001",
    services: ["prescription_glasses", "fashion_frames", "contact_lenses", "eye_test", "doctor_visit"],
    treatments: [],
    visitInDays: 3,
  },
  {
    id: "demo-chattogram",
    nameEn: "DEMO GEC Eye Corner",
    nameBn: "ডেমো জিইসি আই কর্নার",
    division: "chattogram",
    district: "chattogram",
    upazila: "panchlaish",
    addressEn: "DEMO address, GEC Circle, Chattogram",
    addressBn: "ডেমো ঠিকানা, জিইসি মোড়, চট্টগ্রাম",
    lat: 22.359,
    lng: 91.8217,
    phone: "+8801000000002",
    services: ["prescription_glasses", "kids_eyewear", "eye_test", "doctor_visit"],
    treatments: [],
    visitInDays: 6,
  },
  {
    id: "demo-rajshahi",
    nameEn: "DEMO Shaheb Bazar Opticians",
    nameBn: "ডেমো সাহেব বাজার অপটিশিয়ান্স",
    division: "rajshahi",
    district: "rajshahi",
    upazila: "boalia",
    addressEn: "DEMO address, Shaheb Bazar, Rajshahi",
    addressBn: "ডেমো ঠিকানা, সাহেব বাজার, রাজশাহী",
    lat: 24.366,
    lng: 88.6,
    phone: "+8801000000003",
    services: ["prescription_glasses", "fashion_frames", "contact_lenses"],
    treatments: [],
    visitInDays: null,
  },
] as const;

async function removeDemoShops() {
  for (const name of ["shops", "camps", "products"]) {
    const snap = await db.collection(name).where("isDemo", "==", true).get();
    for (const doc of snap.docs) {
      await db.recursiveDelete(doc.ref);
      console.log(`Deleted ${name}/${doc.id}`);
    }
    console.log(`Removed ${snap.size} demo ${name}.`);
  }
}

/** One clearly-labelled DEMO camp so the camps page and registration form can be tested. */
async function seedDemoCamp() {
  const ref = db.doc("camps/demo-camp");
  await db.recursiveDelete(ref);
  await ref.set({
    isDemo: true,
    titleEn: "DEMO free eye camp (test only)",
    titleBn: "ডেমো বিনামূল্যে চক্ষু শিবির (শুধু পরীক্ষার জন্য)",
    date: inDays(10),
    addressEn: "DEMO venue, Dhanmondi, Dhaka",
    addressBn: "ডেমো স্থান, ধানমন্ডি, ঢাকা",
    location: new GeoPoint(23.7465, 90.376),
    partnerShopId: "demo-dhanmondi",
    partner: "DEMO Dhanmondi Optical",
    services: ["vision_test", "free_glasses", "referral"],
    capacity: 50,
    registeredCount: 0,
    status: "upcoming",
    results: null,
    photos: [],
    createdAt: FieldValue.serverTimestamp(),
  });
  console.log("camps/demo-camp");
}

/** A few DEMO catalogue items so the supply store can be tried. Prices are placeholders, not real offers. */
async function seedDemoProducts() {
  const items = [
    { id: "demo-frame", sku: "DEMO-F1", nameEn: "DEMO metal frame", nameBn: "ডেমো মেটাল ফ্রেম", category: "frame", wholesalePrice: 1, stock: 20 },
    { id: "demo-lens", sku: "DEMO-L1", nameEn: "DEMO single-vision lens pair", nameBn: "ডেমো সিঙ্গেল ভিশন লেন্স জোড়া", category: "lens", wholesalePrice: 1, stock: 50 },
    { id: "demo-chart", sku: "DEMO-E1", nameEn: "DEMO vision test chart", nameBn: "ডেমো দৃষ্টি পরীক্ষার চার্ট", category: "equipment", wholesalePrice: 1, stock: 5 },
  ];
  for (const { id, ...item } of items) {
    await db.doc(`products/${id}`).set({
      ...item,
      isDemo: true,
      descriptionEn: "DEMO product for testing. Not for sale.",
      descriptionBn: "পরীক্ষার জন্য ডেমো পণ্য। বিক্রির জন্য নয়।",
      images: [],
      active: true,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  console.log(`products: ${items.length} DEMO items`);
}

async function seed() {
  // Locations: one document, cached on the client.
  const locations = JSON.parse(readFileSync("data/bd-locations.json", "utf8"));
  delete locations._note;
  await db.doc("locations/bd").set({ ...locations, updatedAt: FieldValue.serverTimestamp() });
  console.log(`locations/bd: ${locations.divisions.length} divisions`);

  const batch = db.batch();
  for (const s of services) batch.set(db.doc(`services/${s.key}`), s);
  for (const t of treatments) {
    batch.set(db.doc(`treatments/${t.key}`), {
      ...t,
      summaryBn: "TODO: লেখা হবে এবং একজন চিকিৎসক যাচাই করবেন।",
      summaryEn: "TODO: to be written and reviewed by a doctor.",
    });
  }
  await batch.commit();
  console.log(`services: ${services.length}, treatments: ${treatments.length}`);

  for (const shop of demoShops) {
    const ref = db.doc(`shops/${shop.id}`);
    await db.recursiveDelete(ref); // re-seed cleanly
    await ref.set({
      isDemo: true,
      ownerUid: `demo-owner-${shop.id}`,
      slug: shop.id,
      nameEn: shop.nameEn,
      nameBn: shop.nameBn,
      description: "DEMO shop for testing only. Delete before launch.",
      phone: shop.phone,
      whatsapp: shop.phone,
      address: { en: shop.addressEn, bn: shop.addressBn },
      division: shop.division,
      district: shop.district,
      upazila: shop.upazila,
      location: new GeoPoint(shop.lat, shop.lng),
      geohash: geohashForLocation([shop.lat, shop.lng]),
      hours: weekHours,
      services: [...shop.services],
      treatments: [...shop.treatments],
      priceRanges: {},
      photos: [],
      status: "approved",
      verified: false,
      nextDoctorVisit: shop.visitInDays === null ? null : inDays(shop.visitInDays),
      stats: { views: 0, calls: 0, directions: 0, appointments: 0 },
      createdAt: FieldValue.serverTimestamp(),
    });
    await ref.collection("private").doc("details").set({ tradeLicenceNo: "DEMO-LICENCE" });
    if (shop.visitInDays !== null) {
      await ref
        .collection("doctorVisits")
        .doc("demo-visit")
        .set({
          doctor: placeholderDoctor,
          date: inDays(shop.visitInDays),
          startTime: "10:00",
          endTime: "13:00",
          fee: null,
          slots: 10,
        });
    }
    console.log(`shops/${shop.id}`);
  }

  await seedDemoCamp();
  await seedDemoProducts();

  console.log(
    "\nDone. Demo shops and the demo camp are marked isDemo: true — remove them with `npm run seed -- --remove-demo`.",
  );
}

(args.has("--remove-demo") ? removeDemoShops() : seed()).catch((err) => {
  console.error(err);
  process.exit(1);
});
