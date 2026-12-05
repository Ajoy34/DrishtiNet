/**
 * Sets a user's role as a Firebase Auth custom claim (what the security rules check)
 * and mirrors it on users/{uid}.
 *
 *   npm run set-role -- --email someone@example.com --role admin
 *   npm run set-role -- --phone 01712345678 --role shop_owner
 *   npm run set-role -- --uid abc123 --role user
 *
 * The user must sign in again for the new role to take effect.
 * Without FIREBASE_AUTH_EMULATOR_HOST this changes the REAL project and asks for --allow-production.
 */
import { parseArgs } from "node:util";
import { FieldValue } from "firebase-admin/firestore";
import { isRole, roles } from "../src/lib/auth/roles";
import { adminAuth, adminDb, usingEmulators } from "./firebase-admin";
import { normaliseBdMobile } from "../src/lib/phone";

const { values } = parseArgs({
  options: {
    uid: { type: "string" },
    email: { type: "string" },
    phone: { type: "string" },
    role: { type: "string" },
    "allow-production": { type: "boolean", default: false },
  },
});

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function main() {
  if (!isRole(values.role)) fail(`--role must be one of: ${roles.join(", ")}`);
  if (!usingEmulators() && !values["allow-production"]) {
    fail("Not using the emulators: this would change a REAL user. Pass --allow-production if you mean it.");
  }

  const auth = adminAuth();
  let user;
  if (values.uid) user = await auth.getUser(values.uid);
  else if (values.email) user = await auth.getUserByEmail(values.email);
  else if (values.phone) {
    const phone = normaliseBdMobile(values.phone) ?? fail("Not a valid Bangladeshi mobile number.");
    user = await auth.getUserByPhoneNumber(phone);
  } else fail("Pass one of --uid, --email or --phone.");

  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), role: values.role });
  await adminDb()
    .doc(`users/${user.uid}`)
    .set({ role: values.role, roleUpdatedAt: FieldValue.serverTimestamp() }, { merge: true });

  console.log(`Set role "${values.role}" for ${user.email ?? user.phoneNumber ?? user.uid} (${user.uid}).`);
  console.log("They need to sign out and sign in again for it to apply.");
}

main().catch((err) => fail(err instanceof Error ? err.message : String(err)));
