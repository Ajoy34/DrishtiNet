/**
 * Downloads every eye-care place in Bangladesh from OpenStreetMap (opticians, optometrists,
 * eye hospitals, eye clinics/doctors) into public/data/eyecare-bd.json for the "near me" map.
 *
 *   node scripts/fetch-osm-eyecare.mjs
 *
 * Runs nightly in CI. If every Overpass server fails, the existing file is kept, so a bad
 * night never breaks the site. Data © OpenStreetMap contributors, ODbL 1.0.
 */
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "public/data/eyecare-bd.json";
// Simplified Bangladesh border (OpenStreetMap via Nominatim). The query uses a bounding box,
// which also covers parts of India and Myanmar; this keeps only places inside Bangladesh.
const OUTLINE = JSON.parse(readFileSync(new URL("./bd-outline.json", import.meta.url), "utf8"));

/** Ray casting on [lng, lat] rings; a point inside the outer ring and outside its holes. */
function inRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function inBangladesh(lat, lng) {
  return OUTLINE.coordinates.some(([outer, ...holes]) => inRing(lng, lat, outer) && !holes.some((h) => inRing(lng, lat, h)));
}
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const EYE = "eye|chokkhu|chakkhu|chakshu|চক্ষু|চোখ|ophthalm|optic|vision|lasik|retina|glaucoma";
// Bangladesh's bounding box (south, west, north, east): much cheaper for the servers than an
// area lookup. It also covers slivers of India and Myanmar along the border; the near-me map
// only shows places within a few km of the visitor, so that is acceptable.
const BBOX = "20.5,88.0,26.7,92.7";
const UA = "DrishtiNet/1.0 (Bangladesh eye-care directory; https://ajoy34.github.io/DrishtiNet/)";
// One small query per exact tag: each uses the servers' tag index, so the name pattern only
// runs over a few thousand places. A single combined query times out.
const PARTS = [
  `nwr["shop"="optician"](${BBOX});`,
  `nwr["healthcare"="optometrist"](${BBOX});`,
  `nwr["healthcare:speciality"="ophthalmology"](${BBOX});`,
  `nwr["amenity"="hospital"]["name"~"${EYE}",i](${BBOX});`,
  `nwr["amenity"="clinic"]["name"~"${EYE}",i](${BBOX});`,
  `nwr["amenity"="doctors"]["name"~"${EYE}",i](${BBOX});`,
];
const query = (part) => `[out:json][timeout:90];
(${part});
out center tags;`;

function kind(t) {
  if (t.amenity === "hospital" || t.healthcare === "hospital") return "hospital";
  if (t.shop === "optician") return "shop";
  if (t.amenity === "clinic" || t.healthcare === "clinic" || t.healthcare === "centre") return "clinic";
  return "doctor";
}
const round = (n) => Math.round(n * 1e5) / 1e5;

async function fetchPart(part) {
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const url of ENDPOINTS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA },
          body: new URLSearchParams({ data: query(part) }),
          signal: AbortSignal.timeout(120_000),
        });
        if (!res.ok) throw new Error(`${res.status}`);
        const json = await res.json();
        // Overpass reports overload or timeouts as a 200 with a remark.
        if (json.remark && /error|timed out|out of memory/i.test(json.remark)) throw new Error(json.remark.slice(0, 120));
        console.log(`ok ${part.slice(0, 50)}… from ${new URL(url).host}: ${json.elements.length}`);
        return json.elements;
      } catch (err) {
        console.warn(`failed ${new URL(url).host}: ${String(err.message ?? err).slice(0, 100)}`);
      }
    }
    await new Promise((r) => setTimeout(r, 10_000 * (attempt + 1)));
  }
  return null;
}

async function download() {
  const all = [];
  for (const part of PARTS) {
    const els = await fetchPart(part);
    if (!els) return null; // all-or-nothing: never publish a partial snapshot
    all.push(...els);
  }
  return all;
}

const elements = await download();
if (!elements) {
  console.warn("All Overpass servers failed; keeping the existing snapshot.");
  process.exit(0);
}

const seen = new Set();
const places = [];
for (const el of elements) {
  const t = el.tags ?? {};
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  const name = t["name:en"] ?? t.name ?? t["name:bn"];
  if (lat == null || lng == null || !name || !inBangladesh(lat, lng)) continue;
  const key = `${name.toLowerCase()}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const bn = t["name:bn"] ?? (/[ঀ-৿]/.test(t.name ?? "") ? t.name : null);
  const addr = [t["addr:housenumber"], t["addr:street"], t["addr:suburb"] ?? t["addr:neighbourhood"], t["addr:city"]].filter(Boolean).join(", ") || t["addr:full"] || null;
  // Compact rows keep the file small for phones: [id, kind, name, nameBn, lat, lng, phone, address]
  places.push([`${el.type[0]}${el.id}`, kind(t), name, bn, round(lat), round(lng), t.phone ?? t["contact:phone"] ?? null, addr]);
}

let previous = 0;
try {
  previous = JSON.parse(readFileSync(OUT, "utf8")).places.length;
} catch {
  // first run
}
// Guard against a truncated download replacing a good snapshot.
if (previous > 50 && places.length < previous * 0.5) {
  console.warn(`Only ${places.length} places (had ${previous}); keeping the existing snapshot.`);
  process.exit(0);
}
writeFileSync(
  OUT,
  JSON.stringify({ updated: new Date().toISOString().slice(0, 10), licence: "© OpenStreetMap contributors, ODbL 1.0", places }) + "\n",
);
console.log(`wrote ${places.length} places to ${OUT}`);
