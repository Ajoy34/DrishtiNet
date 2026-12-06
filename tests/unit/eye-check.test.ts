import { describe, expect, it } from "vitest";
import { assess, conditions, specialists } from "@/content/eye-check";
import { eyeTestGroups } from "@/content/eye-tests";

const ids = (m: ReturnType<typeof assess>) => m.map((x) => x.condition.id);

describe("eye-check helper", () => {
  it("school child with blurry distance → short sight, children's eye doctor", () => {
    const m = assess({ age: "child", symptoms: ["blur_far", "close"], duration: "weeks", risks: [] });
    expect(m[0].condition.id).toBe("myopia");
    expect(m[0].specialist).toBe("paediatric");
    expect(m[0].urgency).toBe("routine");
  });

  it("over 40 with near blur → presbyopia at an eye shop", () => {
    const m = assess({ age: "over40", symptoms: ["blur_near"], duration: "weeks", risks: [] });
    expect(m[0].condition.id).toBe("presbyopia");
    expect(m[0].specialist).toBe("shop");
  });

  it("pain + light sensitivity with contact lenses → emergency", () => {
    const m = assess({ age: "adult", symptoms: ["pain", "light", "red"], duration: "days", risks: ["contact_lens"] });
    expect(m[0].condition.id).toBe("keratitis");
    expect(m[0].urgency).toBe("emergency");
  });

  it("diabetes alone suggests a routine retina check", () => {
    const m = assess({ age: "over40", symptoms: ["itchy"], duration: "days", risks: ["diabetes"] });
    expect(ids(m)).toContain("retinopathy");
    expect(m.find((x) => x.condition.id === "retinopathy")?.urgency).toBe("routine");
  });

  it("sudden onset raises routine problems to soon", () => {
    const m = assess({ age: "adult", symptoms: ["blur_far"], duration: "sudden", risks: [] });
    expect(m[0].urgency).toBe("soon");
  });

  it("age filters apply: no presbyopia for children, no adult double-vision for children", () => {
    const m = assess({ age: "child", symptoms: ["blur_near", "double"], duration: "weeks", risks: [] });
    expect(ids(m)).not.toContain("presbyopia");
    expect(ids(m)).not.toContain("double_adult");
    expect(ids(m)).toContain("squint");
  });

  it("every condition links only to tests that exist and specialists that exist", () => {
    const known = new Set(eyeTestGroups.flatMap((g) => g.tests).map((t) => t.id));
    for (const c of conditions) {
      for (const t of c.tests) expect(known, `${c.id} → ${t}`).toContain(t);
      expect(specialists[c.specialist]).toBeDefined();
    }
  });
});

import { hasDangerSign, classifyAiError } from "@/lib/ai/eye-chat";

describe("AI chat safety net", () => {
  it.each([
    "I suddenly lost vision in my left eye",
    "lime went into my child's eye",
    "there is a curtain over my vision",
    "হঠাৎ এক চোখে দেখতে পাচ্ছি না",
    "চোখে চুন পড়েছে",
    "খেলতে গিয়ে চোখে আঘাত লেগেছে",
  ])("flags danger: %s", (t) => expect(hasDangerSign(t)).toBe(true));

  it.each(["My eyes are red and itchy", "আমার বাচ্চা বোর্ডের লেখা দেখতে পায় না", "What does -2.50 mean?"])(
    "does not flag: %s",
    (t) => expect(hasDangerSign(t)).toBe(false),
  );

  it("classifies SDK errors", () => {
    expect(classifyAiError({ code: "AI/api-not-enabled", message: "x" })).toBe("off");
    expect(classifyAiError(new Error("[429] Resource exhausted"))).toBe("quota");
    expect(classifyAiError(new TypeError("Failed to fetch"))).toBe("network");
  });
});
