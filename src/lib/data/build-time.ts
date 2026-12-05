/**
 * Build-time reads (server components during `next build`) through the Firestore REST API.
 * Only publicly readable data is fetched, without credentials: the same rules that protect
 * the browser apply here. Any failure (no database yet, emulator not running, offline CI)
 * returns empty data so the build still succeeds; pages then load live data in the browser.
 */
import "server-only";
import { decodeFields, type RestValue } from "./rest-decode";
import { normaliseShop } from "./normalise";
import type { Shop } from "./types";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "";
const emulator =
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true" ? process.env.FIRESTORE_EMULATOR_HOST : undefined;

function documentsUrl(): string {
  const host = emulator ? `http://${emulator}` : "https://firestore.googleapis.com";
  return `${host}/v1/projects/${projectId}/databases/(default)/documents`;
}

type RestDocument = { name: string; fields?: Record<string, RestValue> };

async function runQuery(structuredQuery: object): Promise<RestDocument[]> {
  if (!projectId) return [];
  try {
    const res = await fetch(`${documentsUrl()}:runQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`[build-time] Firestore query failed (${res.status}); building without live data.`);
      return [];
    }
    const rows = (await res.json()) as { document?: RestDocument }[];
    return rows.flatMap((r) => (r.document ? [r.document] : []));
  } catch {
    console.warn("[build-time] Firestore unreachable; building without live data.");
    return [];
  }
}

const idOf = (doc: RestDocument) => doc.name.split("/").pop() ?? "";

let shopsPromise: Promise<Shop[]> | undefined;

/** All approved shops at build time (memoised for the whole build process). */
export function getApprovedShopsAtBuild(): Promise<Shop[]> {
  shopsPromise ??= runQuery({
    from: [{ collectionId: "shops" }],
    where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "approved" } } },
    limit: 2000,
  }).then((docs) => docs.map((d) => normaliseShop(idOf(d), decodeFields(d.fields))));
  return shopsPromise;
}
