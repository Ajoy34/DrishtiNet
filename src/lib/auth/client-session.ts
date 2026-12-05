/**
 * Browser-side sign-in state. The site is a static export, so there is no session cookie:
 * Firebase Auth keeps the user signed in (IndexedDB) and Firestore rules check the ID token.
 *
 * To keep pages light for visitors who never sign in, the Firebase Auth SDK is loaded only
 * when this small localStorage hint says someone signed in on this device.
 */
const HINT_KEY = "dn_signed_in";
export const AUTH_CHANGE_EVENT = "dn-auth-change";

export function hasSignedInHint(): boolean {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function setHint(on: boolean) {
  try {
    if (on) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // Private mode or storage blocked: the header just shows "Sign in".
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export const markSignedIn = () => setHint(true);
export const clearSignedIn = () => setHint(false);
