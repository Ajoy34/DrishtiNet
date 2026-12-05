/**
 * Firebase Admin SDK setup for the Node scripts in /scripts (seed, set-role).
 * The website itself is a static export and never uses the Admin SDK: keep this file
 * out of src/ so it can never end up in a browser bundle.
 *
 * Credentials, in order:
 *  1. FIREBASE_SERVICE_ACCOUNT_KEY (base64 of the service-account JSON) — e.g. in CI.
 *  2. Emulators (FIRESTORE_EMULATOR_HOST / FIREBASE_AUTH_EMULATOR_HOST set) — no credentials needed.
 *  3. Application Default Credentials — `gcloud auth application-default login`.
 */
import { applicationDefault, cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

const APP_NAME = "admin";

function projectId(): string | undefined {
  return process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
}

export function usingEmulators(): boolean {
  return Boolean(process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST);
}

function createAdminApp(): App {
  const options = {
    projectId: projectId(),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  };
  const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (key) {
    const json = JSON.parse(Buffer.from(key, "base64").toString("utf8"));
    return initializeApp({ ...options, credential: cert(json) }, APP_NAME);
  }
  if (usingEmulators()) return initializeApp(options, APP_NAME);
  return initializeApp({ ...options, credential: applicationDefault() }, APP_NAME);
}

export function getAdminApp(): App {
  return getApps().find((app) => app.name === APP_NAME) ?? createAdminApp();
}

export const adminAuth = (): Auth => getAuth(getAdminApp());
export const adminDb = (): Firestore => getFirestore(getAdminApp());
export const adminStorage = (): Storage => getStorage(getAdminApp());
