/**
 * Firebase client SDK (browser). Import only from Client Components.
 * When NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true it talks to the local Emulator Suite.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

const useEmulators = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";
const emulatorHost = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST ?? "127.0.0.1";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const appCheckSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;
/** reCAPTCHA Enterprise ("Fraud Defense") key: preferred, since reCAPTCHA classic is deprecated. */
const appCheckEnterpriseKey = process.env.NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY;

let appCheckReady: Promise<void> = Promise.resolve();

/** Resolves once App Check (if configured) is initialised; await before calling AI Logic. */
export const whenAppCheckReady = () => appCheckReady;

export function getFirebaseApp(): FirebaseApp {
  if (getApps().length) return getApp();
  const app = initializeApp(firebaseConfig);
  // App Check proves requests come from this site (blocks scripted spam on the public forms).
  // Loaded lazily and only when a site key is configured; the emulators do not need it.
  // App Check also lets the AI eye chat through, since Firebase AI Logic enforces it.
  if ((appCheckEnterpriseKey || appCheckSiteKey) && !useEmulators && typeof window !== "undefined") {
    appCheckReady = import("firebase/app-check").then(({ initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider }) => {
      initializeAppCheck(app, {
        provider: appCheckEnterpriseKey
          ? new ReCaptchaEnterpriseProvider(appCheckEnterpriseKey)
          : new ReCaptchaV3Provider(appCheckSiteKey as string),
        isTokenAutoRefreshEnabled: true,
      });
    });
  }
  return app;
}

let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;

export function getClientAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    if (useEmulators) connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
  }
  return auth;
}

export function getClientDb(): Firestore {
  if (!db) {
    db = getFirestore(getFirebaseApp());
    if (useEmulators) connectFirestoreEmulator(db, emulatorHost, 8080);
  }
  return db;
}

export function getClientStorage(): FirebaseStorage {
  if (!storage) {
    storage = getStorage(getFirebaseApp());
    if (useEmulators) connectStorageEmulator(storage, emulatorHost, 9199);
  }
  return storage;
}
