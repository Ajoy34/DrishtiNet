/**
 * Eye-care places around a point from OpenStreetMap, via the public Overpass API (free,
 * ODbL licence: show "© OpenStreetMap contributors"). Called from the browser only, with a
 * per-session cache so moving back and forth does not repeat requests.
 *
 * OSM data is community-made: it can be incomplete or out of date, and nothing here is
 * checked by DrishtiNet. Only partner shops are verified.
 */
import { distanceBetween } from "geofire-common";

export type PlaceKind = "shop" | "hospital" | "clinic" | "doctor";
export type OsmPlace = {
  id: string;
  kind: PlaceKind;
  name: string;
  nameBn: string | null;
  lat: number;
  lng: number;
  km: number;
  phone: string | null;
  address: string | null;
  openingHours: string | null;
};

const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
const EYE_NAME = "eye|chokkhu|chakkhu|chakshu|চক্ষু|চোখ|ophthalm|optic|optical|vision|lasik|retina|glaucoma";

export function overpassQuery(lat: number, lng: number, radiusM: number): string {
  const a = `(around:${Math.round(radiusM)},${lat.toFixed(5)},${lng.toFixed(5)})`;
  return `[out:json][timeout:25];
(
  nwr["shop"="optician"]${a};
  nwr["healthcare"="optometrist"]${a};
  nwr["healthcare:speciality"~"ophthalmology"]${a};
  nwr["amenity"~"^(hospital|clinic|doctors)$"]["name"~"${EYE_NAME}",i]${a};
  nwr["healthcare"~"^(hospital|clinic|doctor|centre)$"]["name"~"${EYE_NAME}",i]${a};
);
out center tags 400;`;
}

type Element = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function classify(tags: Record<string, string>): PlaceKind {
  const amenity = tags.amenity ?? "";
  const healthcare = tags.healthcare ?? "";
  if (amenity === "hospital" || healthcare === "hospital") return "hospital";
  if (tags.shop === "optician") return "shop";
  if (amenity === "clinic" || healthcare === "clinic" || healthcare === "centre") return "clinic";
  return "doctor";
}

function address(tags: Record<string, string>): string | null {
  const parts = [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"] ?? tags["addr:neighbourhood"], tags["addr:city"]].filter(Boolean);
  return parts.length ? parts.join(", ") : (tags["addr:full"] ?? null);
}

export function parseOverpass(json: { elements?: Element[] }, from: [number, number]): OsmPlace[] {
  const seen = new Set<string>();
  const places: OsmPlace[] = [];
  for (const el of json.elements ?? []) {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    const tags = el.tags ?? {};
    const name = tags.name ?? tags["name:en"] ?? tags["name:bn"];
    if (lat == null || lng == null || !name) continue;
    const key = `${name.toLowerCase()}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    places.push({
      id: `${el.type}/${el.id}`,
      kind: classify(tags),
      name: tags["name:en"] ?? name,
      nameBn: tags["name:bn"] ?? (/[ঀ-৿]/.test(name) ? name : null),
      lat,
      lng,
      km: distanceBetween(from, [lat, lng]),
      phone: tags.phone ?? tags["contact:phone"] ?? null,
      address: address(tags),
      openingHours: tags.opening_hours ?? null,
    });
  }
  return places.sort((x, y) => x.km - y.km);
}

/** Places within `radiusKm`, nearest first. Throws if every endpoint fails. */
export async function fetchNearbyEyeCare(lat: number, lng: number, radiusKm: number): Promise<OsmPlace[]> {
  const cacheKey = `dn_osm_${lat.toFixed(3)}_${lng.toFixed(3)}_${radiusKm}`;
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as OsmPlace[];
  } catch {
    // no storage: just fetch
  }
  const body = `data=${encodeURIComponent(overpassQuery(lat, lng, radiusKm * 1000))}`;
  let lastError: unknown;
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`overpass ${res.status}`);
      const places = parseOverpass(await res.json(), [lat, lng]);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(places));
      } catch {
        // ignore quota errors
      }
      return places;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
