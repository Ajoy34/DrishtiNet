import type { User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";

/**
 * Creates users/{uid} on first sign-in. Rules only allow role "user" here;
 * shop_owner and admin are granted with the `role` custom claim (npm run set-role).
 */
export async function ensureUserProfile(user: User): Promise<void> {
  const ref = doc(getClientDb(), "users", user.uid);
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    name: user.displayName ?? null,
    email: user.email ?? null,
    phone: user.phoneNumber ?? null,
    role: "user",
    createdAt: serverTimestamp(),
  });
}
