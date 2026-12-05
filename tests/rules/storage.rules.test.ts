/**
 * Storage security-rule tests. Run with: npm run test:rules
 */
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;
const OWNER = "owner-1";

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-bd-eyecare-rules",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "shops/s1"), { ownerUid: OWNER, status: "approved" });
  });
});

const owner = (uid = OWNER) => env.authenticatedContext(uid, { role: "shop_owner" }).storage();
const smallPng = new Uint8Array(1024);
const bigPng = new Uint8Array(2 * 1024 * 1024 + 1);

describe("shop photos", () => {
  it("owner uploads a small image to own shop", async () => {
    await assertSucceeds(
      uploadBytes(ref(owner(), "shops/s1/front.png"), smallPng, { contentType: "image/png" }),
    );
  });

  it("rejects images over 2 MB", async () => {
    await assertFails(uploadBytes(ref(owner(), "shops/s1/big.png"), bigPng, { contentType: "image/png" }));
  });

  it("rejects non-images", async () => {
    await assertFails(
      uploadBytes(ref(owner(), "shops/s1/file.pdf"), smallPng, { contentType: "application/pdf" }),
    );
  });

  it("rejects uploads to someone else's shop", async () => {
    await assertFails(
      uploadBytes(ref(owner("owner-2"), "shops/s1/x.png"), smallPng, { contentType: "image/png" }),
    );
  });

  it("rejects anonymous uploads and uploads outside shops/", async () => {
    await assertFails(
      uploadBytes(ref(env.unauthenticatedContext().storage(), "shops/s1/x.png"), smallPng, {
        contentType: "image/png",
      }),
    );
    await assertFails(uploadBytes(ref(owner(), "camps/c1/x.png"), smallPng, { contentType: "image/png" }));
  });
});
