/**
 * Firestore security-rule tests. Run with: npm run test:rules
 * (starts the Firestore + Storage emulators; needs Java 21).
 */
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;

const OWNER = "owner-1";
const OTHER_OWNER = "owner-2";

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-bd-eyecare-rules",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "shops/approved-shop"), {
      ownerUid: OWNER,
      status: "approved",
      verified: true,
      nameEn: "Approved shop",
      slug: "approved-shop",
    });
    await setDoc(doc(db, "shops/pending-shop"), {
      ownerUid: OTHER_OWNER,
      status: "pending",
      verified: false,
      nameEn: "Pending shop",
      slug: "pending-shop",
    });
    await setDoc(doc(db, "shops/approved-shop/doctorVisits/v1"), {
      doctor: { name: "DEMO", bmdcRegNo: "DEMO-0000", qualification: "", specialty: "" },
      date: Timestamp.now(),
      startTime: "10:00",
      endTime: "13:00",
    });
    await setDoc(doc(db, "shops/approved-shop/doctorVisits/v1/appointments/a1"), {
      userName: "Test",
      phone: "+8801700000000",
      status: "requested",
      userUid: "booker-1",
    });
    await setDoc(doc(db, "users/user-1"), { name: "U", role: "user" });
    await setDoc(doc(db, "fundingEnquiries/f1"), { name: "X" });
    await setDoc(doc(db, "camps/c1"), { title: "Camp", status: "upcoming" });
    await setDoc(doc(db, "camps/c1/registrations/r1"), { name: "R", phone: "+8801700000001" });
    await setDoc(doc(db, "products/p1"), { name: "Frame", wholesalePrice: 100 });
    await setDoc(doc(db, "supplyOrders/o1"), { ownerUid: OWNER, total: 100 });
  });
});

const anon = () => env.unauthenticatedContext().firestore();
const user = (uid = "user-1") => env.authenticatedContext(uid, { role: "user" }).firestore();
const owner = (uid = OWNER) => env.authenticatedContext(uid, { role: "shop_owner" }).firestore();
const admin = () => env.authenticatedContext("admin-1", { role: "admin" }).firestore();

describe("shops", () => {
  it("public can read approved shops", async () => {
    await assertSucceeds(getDoc(doc(anon(), "shops/approved-shop")));
  });

  it("public cannot read pending shops", async () => {
    await assertFails(getDoc(doc(anon(), "shops/pending-shop")));
  });

  it("public list must filter on approved status", async () => {
    await assertSucceeds(getDocs(query(collection(anon(), "shops"), where("status", "==", "approved"))));
    await assertFails(getDocs(collection(anon(), "shops")));
  });

  it("owner can read own pending shop", async () => {
    await assertSucceeds(getDoc(doc(owner(OTHER_OWNER), "shops/pending-shop")));
  });

  it("owner can edit allowed fields of own shop", async () => {
    await assertSucceeds(updateDoc(doc(owner(), "shops/approved-shop"), { nameEn: "New name" }));
  });

  it("owner cannot change status, verified, ownerUid or stats", async () => {
    const ref = doc(owner(), "shops/approved-shop");
    await assertFails(updateDoc(ref, { status: "pending" }));
    await assertFails(updateDoc(ref, { verified: false }));
    await assertFails(updateDoc(ref, { ownerUid: "someone-else" }));
    await assertFails(updateDoc(ref, { stats: { views: 9999 } }));
  });

  it("owner cannot edit another owner's shop", async () => {
    await assertFails(updateDoc(doc(owner(), "shops/pending-shop"), { nameEn: "Hijack" }));
  });

  it("a plain user cannot edit a shop even if ownerUid matches", async () => {
    await assertFails(
      updateDoc(doc(env.authenticatedContext(OWNER, { role: "user" }).firestore(), "shops/approved-shop"), {
        nameEn: "x",
      }),
    );
  });

  it("owner may keep nextDoctorVisit in step, as a date or null only", async () => {
    const ref = doc(owner(), "shops/approved-shop");
    await assertSucceeds(updateDoc(ref, { nextDoctorVisit: Timestamp.now() }));
    await assertSucceeds(updateDoc(ref, { nextDoctorVisit: null }));
    await assertFails(updateDoc(ref, { nextDoctorVisit: "tomorrow" }));
  });

  it("anyone may add exactly 1 to one counter of an approved shop", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await updateDoc(doc(ctx.firestore(), "shops/approved-shop"), { stats: { views: 5, calls: 0 } });
      await updateDoc(doc(ctx.firestore(), "shops/pending-shop"), { stats: { views: 0 } });
    });
    const ref = doc(anon(), "shops/approved-shop");
    await assertSucceeds(updateDoc(ref, { "stats.views": increment(1) }));
    await assertSucceeds(updateDoc(ref, { "stats.directions": increment(1) }));
    await assertFails(updateDoc(ref, { "stats.views": increment(5) }));
    await assertFails(updateDoc(ref, { "stats.views": increment(1), "stats.calls": increment(1) }));
    await assertFails(updateDoc(ref, { "stats.views": increment(1), nameEn: "x" }));
    await assertFails(updateDoc(ref, { "stats.hacked": increment(1) }));
    await assertFails(updateDoc(doc(anon(), "shops/pending-shop"), { "stats.views": increment(1) }));
  });

  it("nobody but admin creates shops", async () => {
    await assertFails(setDoc(doc(owner(), "shops/new"), { ownerUid: OWNER, status: "approved" }));
    await assertSucceeds(setDoc(doc(admin(), "shops/new"), { ownerUid: OWNER, status: "pending" }));
  });
});

describe("doctor visits and appointments", () => {
  it("public reads visits of approved shops", async () => {
    await assertSucceeds(getDoc(doc(anon(), "shops/approved-shop/doctorVisits/v1")));
  });

  it("owner can add a visit to own shop", async () => {
    await assertSucceeds(
      setDoc(doc(owner(), "shops/approved-shop/doctorVisits/v2"), {
        doctor: { name: "Dr", bmdcRegNo: "A-1", qualification: "", specialty: "" },
        date: Timestamp.now(),
        startTime: "10:00",
        endTime: "12:00",
      }),
    );
  });

  it("other owners cannot add visits", async () => {
    await assertFails(
      setDoc(doc(owner(OTHER_OWNER), "shops/approved-shop/doctorVisits/v3"), {
        doctor: { name: "Dr", bmdcRegNo: "A-1" },
        date: Timestamp.now(),
        startTime: "10:00",
        endTime: "12:00",
      }),
    );
  });

  it("appointments: public can send a valid request but not read any", async () => {
    const path = "shops/approved-shop/doctorVisits/v1/appointments";
    const valid = { userName: "Rahim", phone: "+8801712345678", status: "requested", createdAt: serverTimestamp() };
    await assertFails(getDoc(doc(anon(), `${path}/a1`)));
    await assertSucceeds(setDoc(doc(anon(), `${path}/a2`), valid));
    await assertSucceeds(setDoc(doc(anon(), `${path}/a3`), { ...valid, note: "Evening please" }));
    // Bad phone, wrong status, extra field, client-chosen time, someone else's uid:
    await assertFails(setDoc(doc(anon(), `${path}/a4`), { ...valid, phone: "12345" }));
    await assertFails(setDoc(doc(anon(), `${path}/a5`), { ...valid, status: "accepted" }));
    await assertFails(setDoc(doc(anon(), `${path}/a6`), { ...valid, nid: "123" }));
    await assertFails(setDoc(doc(anon(), `${path}/a7`), { ...valid, createdAt: Timestamp.now() }));
    await assertFails(setDoc(doc(user("u-1"), `${path}/a8`), { ...valid, userUid: "u-2" }));
    await assertSucceeds(setDoc(doc(user("u-1"), `${path}/a9`), { ...valid, userUid: "u-1" }));
  });

  it("appointments: cannot be sent to a shop that is not approved", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "shops/pending-shop/doctorVisits/v9"), { date: Timestamp.now() });
    });
    await assertFails(
      setDoc(doc(anon(), "shops/pending-shop/doctorVisits/v9/appointments/x"), {
        userName: "Rahim",
        phone: "+8801712345678",
        status: "requested",
        createdAt: serverTimestamp(),
      }),
    );
  });

  it("appointments: owner reads and may change only the status", async () => {
    const ref = doc(owner(), "shops/approved-shop/doctorVisits/v1/appointments/a1");
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(updateDoc(ref, { status: "accepted" }));
    await assertFails(updateDoc(ref, { phone: "+8801999999999" }));
    await assertFails(updateDoc(ref, { status: "hacked" }));
  });

  it("appointments: the booker can read their own", async () => {
    await assertSucceeds(
      getDoc(doc(user("booker-1"), "shops/approved-shop/doctorVisits/v1/appointments/a1")),
    );
    await assertFails(getDoc(doc(user("someone"), "shops/approved-shop/doctorVisits/v1/appointments/a1")));
  });
});

describe("roles without custom claims (Spark plan)", () => {
  const noClaim = (uid: string) => env.authenticatedContext(uid).firestore();

  it("users/{uid}.role = admin grants admin access", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "users/boss"), { role: "admin" });
    });
    await assertSucceeds(getDoc(doc(noClaim("boss"), "fundingEnquiries/f1")));
    await assertFails(getDoc(doc(noClaim("user-1"), "fundingEnquiries/f1")));
  });

  it("users/{uid}.role = shop_owner lets the owner edit their shop", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "users/doc-owner"), { role: "shop_owner" });
      await setDoc(doc(ctx.firestore(), "shops/doc-shop"), { ownerUid: "doc-owner", status: "approved" });
    });
    await assertSucceeds(updateDoc(doc(noClaim("doc-owner"), "shops/doc-shop"), { nameEn: "Mine" }));
  });

  it("a user cannot promote themselves", async () => {
    await assertFails(updateDoc(doc(noClaim("user-1"), "users/user-1"), { role: "admin" }));
  });
});

describe("users", () => {
  it("users read only their own profile", async () => {
    await assertSucceeds(getDoc(doc(user("user-1"), "users/user-1")));
    await assertFails(getDoc(doc(user("user-2"), "users/user-1")));
  });

  it("users create their own profile only with role user", async () => {
    const profile = { name: "N", role: "user", createdAt: serverTimestamp() };
    await assertSucceeds(setDoc(doc(user("new-1"), "users/new-1"), profile));
    await assertFails(setDoc(doc(user("new-2"), "users/new-2"), { ...profile, role: "admin" }));
    await assertFails(setDoc(doc(user("new-3"), "users/someone-else"), profile));
    await assertFails(setDoc(doc(anon(), "users/new-4"), profile));
  });

  it("users may change their name but not their role", async () => {
    await assertSucceeds(updateDoc(doc(user("user-1"), "users/user-1"), { name: "New" }));
    await assertFails(updateDoc(doc(user("user-1"), "users/user-1"), { role: "admin" }));
  });
});

describe("private collections", () => {
  it("camp registrations and funding enquiries are readable by admin only", async () => {
    await assertFails(getDoc(doc(user(), "camps/c1/registrations/r1")));
    await assertFails(getDoc(doc(owner(), "fundingEnquiries/f1")));
    await assertSucceeds(getDoc(doc(admin(), "camps/c1/registrations/r1")));
    await assertSucceeds(getDoc(doc(admin(), "fundingEnquiries/f1")));
  });

  it("anyone can register for an upcoming camp with valid fields only", async () => {
    const reg = { name: "Karim", phone: "+8801812345678", ageGroup: "adult", area: "Mirpur", createdAt: serverTimestamp() };
    await assertSucceeds(setDoc(doc(anon(), "camps/c1/registrations/r2"), reg));
    await assertFails(setDoc(doc(anon(), "camps/c1/registrations/r3"), { ...reg, ageGroup: "99" }));
    await assertFails(setDoc(doc(anon(), "camps/c1/registrations/r4"), { ...reg, nid: "1234567890" }));
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "camps/old"), { title: "Old", status: "closed" });
    });
    await assertFails(setDoc(doc(anon(), "camps/old/registrations/r5"), reg));
  });

  it("anyone can send a valid funding enquiry", async () => {
    const enquiry = {
      name: "Nadia",
      email: "nadia@example.org",
      message: "We would like to sponsor a camp.",
      createdAt: serverTimestamp(),
    };
    await assertSucceeds(setDoc(doc(anon(), "fundingEnquiries/f2"), enquiry));
    await assertSucceeds(
      setDoc(doc(anon(), "fundingEnquiries/f3"), { ...enquiry, org: "NGO", amountRange: "1-5 lakh" }),
    );
    await assertFails(setDoc(doc(anon(), "fundingEnquiries/f4"), { name: "spam" }));
    await assertFails(setDoc(doc(anon(), "fundingEnquiries/f5"), { ...enquiry, email: "not-an-email" }));
  });

  it("anyone can apply to list a shop, as pending only", async () => {
    const application = {
      shopName: "Test Optical",
      ownerName: "Owner",
      phone: "+8801912345678",
      address: "12 Road, Mirpur",
      division: "dhaka",
      district: "dhaka",
      services: ["prescription_glasses", "eye_test"],
      applicantUid: "applicant-1",
      status: "pending",
      createdAt: serverTimestamp(),
    };
    const me = user("applicant-1");
    await assertSucceeds(setDoc(doc(me, "shopApplications/s1"), application));
    await assertSucceeds(
      setDoc(doc(me, "shopApplications/s1b"), { ...application, tradeLicenceNo: "TL-1", email: "o@example.com" }),
    );
    await assertFails(setDoc(doc(anon(), "shopApplications/s0"), application));
    await assertFails(setDoc(doc(user("someone"), "shopApplications/s0b"), application));
    await assertFails(setDoc(doc(me, "shopApplications/s2"), { ...application, status: "approved" }));
    await assertFails(setDoc(doc(me, "shopApplications/s3"), { ...application, reviewedBy: "me" }));
    await assertFails(setDoc(doc(me, "shopApplications/s4"), { ...application, services: [] }));
    await assertFails(setDoc(doc(me, "shopApplications/s5"), { ...application, services: ["surgery"] }));
    await assertSucceeds(getDoc(doc(me, "shopApplications/s1")));
    await assertFails(getDoc(doc(anon(), "shopApplications/s1")));
  });

  it("anyone can send a contact, pilot or camp-host enquiry; only admin reads", async () => {
    const enquiry = {
      topic: "camp_host",
      name: "Head Teacher",
      phone: "+8801512345678",
      message: "Our school would like a free eye camp.",
      area: "Savar",
      createdAt: serverTimestamp(),
    };
    await assertSucceeds(setDoc(doc(anon(), "enquiries/e1"), enquiry));
    await assertFails(setDoc(doc(anon(), "enquiries/e2"), { ...enquiry, topic: "spam" }));
    await assertFails(setDoc(doc(anon(), "enquiries/e3"), { ...enquiry, message: "hi" }));
    await assertFails(getDoc(doc(user(), "enquiries/e1")));
    await assertSucceeds(getDoc(doc(admin(), "enquiries/e1")));
  });

  it("camps are public", async () => {
    await assertSucceeds(getDoc(doc(anon(), "camps/c1")));
  });

  it("products are for shop owners only", async () => {
    await assertFails(getDoc(doc(anon(), "products/p1")));
    await assertFails(getDoc(doc(user(), "products/p1")));
    await assertSucceeds(getDoc(doc(owner(), "products/p1")));
  });

  it("owners read only their own supply orders", async () => {
    await assertSucceeds(getDoc(doc(owner(), "supplyOrders/o1")));
    await assertFails(getDoc(doc(owner(OTHER_OWNER), "supplyOrders/o1")));
  });

  const order = {
    shopId: "approved-shop",
    ownerUid: OWNER,
    items: [{ productId: "p1", name: "Frame", qty: 2, unitPrice: 100 }],
    total: 200,
    paymentMethod: "cod",
    status: "requested",
    createdAt: serverTimestamp(),
  };

  it("an owner can order for their own shop, as requested only", async () => {
    await assertSucceeds(setDoc(doc(owner(), "supplyOrders/o2"), order));
    await assertSucceeds(setDoc(doc(owner(), "supplyOrders/o2b"), { ...order, note: "Deliver after 5 pm" }));
    await assertFails(setDoc(doc(owner(), "supplyOrders/o3"), { ...order, status: "confirmed" }));
    await assertFails(setDoc(doc(owner(), "supplyOrders/o4"), { ...order, items: [] }));
    await assertFails(setDoc(doc(owner(), "supplyOrders/o5"), { ...order, paymentMethod: "card" }));
    await assertFails(setDoc(doc(owner(), "supplyOrders/o6"), { ...order, ownerUid: OTHER_OWNER }));
    // Someone else's shop, or a plain user:
    await assertFails(setDoc(doc(owner(OTHER_OWNER), "supplyOrders/o7"), { ...order, ownerUid: OTHER_OWNER }));
    await assertFails(setDoc(doc(user(OWNER), "supplyOrders/o8"), order));
  });

  it("an owner may cancel only while requested, and never confirm", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "supplyOrders/req"), { ...order, createdAt: Timestamp.now() });
      await setDoc(doc(ctx.firestore(), "supplyOrders/conf"), { ...order, status: "confirmed", createdAt: Timestamp.now() });
    });
    await assertFails(updateDoc(doc(owner(), "supplyOrders/req"), { status: "confirmed" }));
    await assertFails(updateDoc(doc(owner(OTHER_OWNER), "supplyOrders/req"), { status: "cancelled" }));
    await assertSucceeds(updateDoc(doc(owner(), "supplyOrders/req"), { status: "cancelled" }));
    await assertFails(updateDoc(doc(owner(), "supplyOrders/conf"), { status: "cancelled" }));
    await assertSucceeds(updateDoc(doc(admin(), "supplyOrders/conf"), { status: "shipped" }));
  });

  it("DrishtiMart: anyone browses the catalogue; only admin edits it", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), "martItems/m1"), { nameEn: "Glasses", price: 1000, active: true });
    });
    await assertSucceeds(getDoc(doc(anon(), "martItems/m1")));
    await assertFails(updateDoc(doc(user(), "martItems/m1"), { price: 1 }));
    await assertSucceeds(updateDoc(doc(admin(), "martItems/m1"), { price: 900 }));
  });

  it("DrishtiMart: anyone can place a valid cash-on-delivery order, nobody else reads it", async () => {
    const order = {
      name: "Rahima",
      phone: "+8801712345678",
      district: "dhaka",
      address: "House 1, Road 2, Mirpur",
      items: [{ itemId: "m1", name: "Glasses", qty: 1, price: 1000 }],
      total: 1000,
      payment: "cod",
      status: "requested",
      createdAt: serverTimestamp(),
    };
    await assertSucceeds(setDoc(doc(anon(), "martOrders/o1"), order));
    await assertSucceeds(setDoc(doc(anon(), "martOrders/o2"), { ...order, prescriptionNote: "Will show at delivery" }));
    await assertFails(setDoc(doc(anon(), "martOrders/o3"), { ...order, payment: "card" }));
    await assertFails(setDoc(doc(anon(), "martOrders/o4"), { ...order, status: "delivered" }));
    await assertFails(setDoc(doc(anon(), "martOrders/o5"), { ...order, items: [] }));
    await assertFails(setDoc(doc(anon(), "martOrders/o6"), { ...order, phone: "123" }));
    await assertFails(setDoc(doc(user("u-1"), "martOrders/o7"), { ...order, userUid: "u-2" }));
    await assertSucceeds(setDoc(doc(user("u-1"), "martOrders/o8"), { ...order, userUid: "u-1" }));
    await assertFails(getDoc(doc(anon(), "martOrders/o1")));
    await assertSucceeds(getDoc(doc(user("u-1"), "martOrders/o8")));
    await assertSucceeds(getDoc(doc(admin(), "martOrders/o1")));
  });

  it("unknown collections are denied", async () => {
    await assertFails(setDoc(doc(user(), "anything/x"), { a: 1 }));
    await assertFails(getDoc(doc(anon(), "anything/x")));
  });
});
