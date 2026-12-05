/**
 * Fills the upazila lists in data/bd-locations.json from a CSV file.
 *
 *   npm run import:upazilas -- path/to/upazilas.csv
 *
 * CSV header (UTF-8): district_key,name_en,name_bn
 *   district_key must match a district "key" in data/bd-locations.json (e.g. "dhaka", "coxs-bazar").
 * Re-running replaces the upazilas of every district that appears in the file.
 * Afterwards run `npm run seed` to push the update to Firestore.
 */
import { readFileSync, writeFileSync } from "node:fs";

type Upazila = { key: string; nameEn: string; nameBn: string };
type District = { key: string; nameEn: string; nameBn: string; upazilas: Upazila[] };
type Locations = { divisions: { key: string; districts: District[] }[] };

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run import:upazilas -- <file.csv>");
  process.exit(1);
}

/** Minimal CSV line parser: handles quoted fields with commas and doubled quotes. */
function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const lines = readFileSync(file, "utf8").replace(/^﻿/, "").split(/\r?\n/).filter(Boolean);
const header = parseLine(lines[0]);
const idx = (name: string) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`Missing column "${name}" in CSV header`);
  return i;
};
const [iDistrict, iEn, iBn] = [idx("district_key"), idx("name_en"), idx("name_bn")];

const byDistrict = new Map<string, Upazila[]>();
for (const line of lines.slice(1)) {
  const cols = parseLine(line);
  const list = byDistrict.get(cols[iDistrict]) ?? [];
  list.push({ key: slug(cols[iEn]), nameEn: cols[iEn], nameBn: cols[iBn] });
  byDistrict.set(cols[iDistrict], list);
}

const path = "data/bd-locations.json";
const data = JSON.parse(readFileSync(path, "utf8")) as Locations;
const known = new Set(data.divisions.flatMap((d) => d.districts.map((x) => x.key)));
const unknown = [...byDistrict.keys()].filter((k) => !known.has(k));
if (unknown.length) {
  console.error(`Unknown district keys: ${unknown.join(", ")}`);
  process.exit(1);
}

let total = 0;
for (const division of data.divisions) {
  for (const district of division.districts) {
    const list = byDistrict.get(district.key);
    if (list) {
      district.upazilas = list.sort((a, b) => a.nameEn.localeCompare(b.nameEn));
      total += list.length;
    }
  }
}
writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Imported ${total} upazilas into ${byDistrict.size} districts. Now run: npm run seed`);
