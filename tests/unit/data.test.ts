import { describe, expect, it } from "vitest";
import { publications } from "@/content/publications";
import { toApa, toBibtex } from "@/lib/citation";
import { normaliseCamp, normaliseShop } from "@/lib/data/normalise";
import { decodeFields } from "@/lib/data/rest-decode";
import { isOpenNow } from "@/lib/hours";
import { shopHref } from "@/lib/links";

describe("Firestore REST decoding + shop normalising", () => {
  it("turns a REST document into a Shop", () => {
    const raw = decodeFields({
      slug: { stringValue: "demo-shop" },
      nameEn: { stringValue: "Demo Optical" },
      nameBn: { stringValue: "ডেমো অপটিক্যাল" },
      address: { mapValue: { fields: { en: { stringValue: "Road 1" }, bn: { stringValue: "রোড ১" } } } },
      location: { geoPointValue: { latitude: 23.7, longitude: 90.4 } },
      services: { arrayValue: { values: [{ stringValue: "eye_test" }, { stringValue: "not-a-service" }] } },
      verified: { booleanValue: true },
      nextDoctorVisit: { timestampValue: "2026-12-10T04:00:00Z" },
      priceRanges: { mapValue: {} },
    });
    const shop = normaliseShop("abc", raw);
    expect(shop.name).toEqual({ en: "Demo Optical", bn: "ডেমো অপটিক্যাল" });
    expect(shop.address.bn).toBe("রোড ১");
    expect([shop.lat, shop.lng]).toEqual([23.7, 90.4]);
    expect(shop.services).toEqual(["eye_test"]);
    expect(shop.verified).toBe(true);
    expect(shop.nextDoctorVisit).toBe(Date.parse("2026-12-10T04:00:00Z"));
  });

  it("gives safe defaults for a half-filled camp", () => {
    const camp = normaliseCamp("c1", { title: "Camp", status: "weird" });
    expect(camp.title).toEqual({ bn: "Camp", en: "Camp" });
    expect(camp.status).toBe("upcoming");
    expect(camp.results).toBeNull();
    expect(camp.registeredCount).toBe(0);
  });
});

describe("opening hours (Bangladesh time)", () => {
  const hours = { sat: { open: "10:00", close: "21:00" }, fri: { open: "18:00", close: "01:00" } };
  // 2026-12-05 is a Saturday. 06:00 UTC = 12:00 in Dhaka (UTC+6).
  it("is open during hours", () => expect(isOpenNow(hours, new Date("2026-12-05T06:00:00Z"))).toBe(true));
  it("is closed after hours", () => expect(isOpenNow(hours, new Date("2026-12-05T16:00:00Z"))).toBe(false));
  it("handles closing after midnight", () => expect(isOpenNow(hours, new Date("2026-12-04T18:30:00Z"))).toBe(true));
  it("is closed on a day with no hours", () => expect(isOpenNow(hours, new Date("2026-12-06T06:00:00Z"))).toBe(false));
  it("is unknown when no hours were entered", () => expect(isOpenNow({})).toBeNull());
});

describe("citations", () => {
  const paper = publications[0];
  it("uses a visible placeholder until authors are supplied", () => {
    expect(toBibtex(paper)).toContain("[AUTHOR LIST]");
    expect(toApa(paper)).toMatch(/^\[AUTHOR LIST\] \(2026\)\. BD Eye-Doc/);
  });
  it("formats authors for APA and BibTeX", () => {
    const p = { ...paper, authors: ["Ayesha Rahman", "Karim Uddin Ahmed"] };
    expect(toApa(p)).toMatch(/^Rahman, A\., & Ahmed, K\. U\. \(2026\)/);
    expect(toBibtex(p)).toContain("author    = {Ayesha Rahman and Karim Uddin Ahmed}");
    expect(toBibtex(p)).toContain("doi       = {10.1109/QPAIN69676.2026.11546216}");
  });
});

describe("shop links", () => {
  it("uses the static page for shops built ahead of time", () => {
    expect(shopHref("bn", "a", new Set(["a"]))).toBe("/bn/shops/a");
  });
  it("uses the browser page for newer shops", () => {
    expect(shopHref("en", "new shop", new Set())).toBe("/en/shop/?s=new%20shop");
  });
});

import { orderTotal } from "@/lib/data/store";

describe("supply orders", () => {
  it("adds up quantity × unit price", () => {
    expect(
      orderTotal([
        { productId: "a", sku: "F1", name: "Frame", qty: 3, unitPrice: 250 },
        { productId: "b", sku: "L1", name: "Lens", qty: 2, unitPrice: 120 },
      ]),
    ).toBe(990);
  });
});

import { explainLine, explainPd, parsePower } from "@/lib/rx";

describe("prescription explainer", () => {
  it("reads minus, plus, Bangla digits and plano", () => {
    expect(parsePower("−2.25")).toBe(-2.25);
    expect(parsePower("+১.৫০")).toBe(1.5);
    expect(parsePower("plano")).toBe(0);
    expect(parsePower("abc")).toBeNaN();
  });

  it("explains short sight with astigmatism", () => {
    const keys = explainLine({ sph: "-2.25", cyl: "-0.75", axis: "180", add: "" }).map((n) => `${n.key}:${n.level ?? ""}`);
    expect(keys).toEqual(["sphMinus:mild", "cyl:mild"]);
  });

  it("flags a missing axis, unusual steps and suggests high-index", () => {
    const keys = explainLine({ sph: "-5.10", cyl: "-1.00", axis: "", add: "" }).map((n) => n.key);
    expect(keys).toEqual(["step", "sphMinus", "axisMissing", "suggestHighIndex"]);
  });

  it("works out the reading power from ADD", () => {
    const add = explainLine({ sph: "-1.00", cyl: "", axis: "", add: "+2.00" }).find((n) => n.key === "add");
    expect(add?.values?.reading).toBe("+1.00");
  });

  it("checks PD", () => {
    expect(explainPd("31.5/31.5")?.key).toBe("pdNote");
    expect(explainPd("20")?.key).toBe("pdOdd");
    expect(explainPd("")).toBeNull();
  });
});
