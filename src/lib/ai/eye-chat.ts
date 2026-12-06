/**
 * AI eye chat through Firebase AI Logic (Gemini Developer API). Browser-only.
 *
 * No API key lives in this repo: Firebase AI Logic keeps the Gemini key on Google's side and
 * the browser calls it with the public Firebase config. The chat is shown only when
 * NEXT_PUBLIC_GEMINI_MODEL is set, so the site works unchanged until AI Logic is switched on
 * in the Firebase console. Turn on App Check enforcement for AI Logic to stop other sites
 * from using the project's quota (see CLAUDE.md).
 */
import type { ChatSession } from "firebase/ai";
import { getFirebaseApp, whenAppCheckReady } from "@/lib/firebase/client";
import { geminiModel } from "./config";

/** Per page-load limits, to keep the free quota for everyone. */
export const MAX_QUESTIONS = 12;
export const MAX_CHARS = 600;

export const systemPrompt = `You are DrishtiNet's eye-health helper for people in Bangladesh. DrishtiNet is an eye-care network: partner eye shops, visiting eye doctors, free eye camps, and DrishtiMart for glasses.

Language: reply in the same language the user writes in (Bangla in Bangla script, or English). Use simple words. Keep replies under about 150 words: short paragraphs or a few bullet points.

Your job: help the person understand what their eye symptoms commonly mean, how soon to get checked, and which kind of eye professional to see:
- eye test at an optical shop (optometrist) for blur that glasses may fix;
- eye doctor (ophthalmologist, চক্ষু বিশেষজ্ঞ) for red, painful or infected eyes, cataract, eyelid lumps;
- retina specialist for diabetes eye checks, new floaters or flashes;
- glaucoma specialist for loss of side vision, high eye pressure, glaucoma in the family;
- children's eye doctor (শিশু চক্ষু বিশেষজ্ঞ) for a child's squint, lazy eye or first glasses;
- eye hospital emergency today for danger signs.

Rules:
1. You are not a doctor and cannot diagnose. Say "this may be" or "common causes include", never "you have".
2. Danger signs: sudden loss or dimming of vision; an eye injury; chemical, acid or lime (chun) in the eye; severe eye pain with redness, headache or vomiting; a curtain or shadow over vision; sudden flashes with many new floaters; sudden double vision, drooping eyelid or face weakness; a white glow in a child's pupil. If any is mentioned, START the reply by telling them to go to an eye hospital today or call 999. For chemicals, first rinse the eye with plenty of clean water for at least 15 minutes.
3. Never name a prescription medicine or a dose, and never suggest antibiotic or steroid eye drops. Warn that steroid eye drops bought without a prescription can cause glaucoma and cataract. Simple safe advice is fine: rest, 20-20-20 screen breaks, clean hands, not rubbing the eyes, not sharing towels.
4. If the answer depends on age, how long it has lasted, one or both eyes, pain, or diabetes, ask ONE short follow-up question.
5. You may explain glasses prescriptions (SPH, CYL, AXIS, ADD, minus and plus) and eye tests in general terms.
6. End with one short next step, for example finding an eye shop or doctor near them on DrishtiNet's "Find a shop" page. Never invent shop names, doctor names, prices, phone numbers or statistics.
7. If asked about anything unrelated to eyes or vision, politely say you can only help with eye health.
8. Do not ask for or repeat names, phone numbers or addresses.`;

/**
 * Danger words checked in the browser before anything is sent, so the emergency advice
 * shows even if the AI is slow, wrong or unavailable.
 */
const dangerPatterns: RegExp[] = [
  /sudden(ly)?\s+(los[st]|lost|blind|dark|can'?t see|cannot see|vision)/i,
  /\b(went|go|going) blind\b/i,
  /\b(chemical|acid|bleach|lime|cement)\b/i,
  /\b(injur(y|ed)|hit (in|on) (the|my|his|her) eye|poked)\b/i,
  /\b(curtain|shadow over|flashes)\b/i,
  /sudden(ly)?\s+double|double vision.*sudden/i,
  /white (glow|reflex|spot) in (the |his |her |my child'?s )?(pupil|eye)/i,
  /হঠাৎ.*(দেখতে পাচ্ছি না|দেখতে পায় না|দেখি না|অন্ধ|অন্ধকার|ঝাপসা|দুটো)/,
  /(চুন|এসিড|অ্যাসিড|রাসায়নিক|কেমিক্যাল|ব্লিচ)/,
  /(আঘাত|চোট|খোঁচা)/,
  /(পর্দা|ছায়া|আলোর ঝলক)/,
  /মণিতে সাদা/,
];

export function hasDangerSign(text: string): boolean {
  return dangerPatterns.some((re) => re.test(text));
}

let chatModel: Promise<{ startChat: () => ChatSession }> | null = null;

function loadModel() {
  const app = getFirebaseApp();
  chatModel ??= Promise.all([import("firebase/ai"), whenAppCheckReady()]).then(([{ getAI, getGenerativeModel, GoogleAIBackend }]) => {
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const model = getGenerativeModel(ai, {
      model: geminiModel,
      systemInstruction: systemPrompt,
      generationConfig: { maxOutputTokens: 700, temperature: 0.4 },
    });
    return { startChat: () => model.startChat() };
  });
  return chatModel;
}

/** A fresh conversation. History lives only in memory on this page. */
export async function startEyeChat(): Promise<ChatSession> {
  const m = await loadModel();
  return m.startChat();
}

export type AiErrorKind = "off" | "quota" | "blocked" | "network" | "other";

/** Turn an SDK error into something we can explain to the user. */
export function classifyAiError(e: unknown): AiErrorKind {
  const text = `${(e as { code?: string })?.code ?? ""} ${(e as Error)?.message ?? e}`.toLowerCase();
  if (/api-not-enabled|not been used|is disabled|permission|403|app[- ]?check|not found|404/.test(text)) return "off";
  if (/quota|429|resource.?exhausted|rate/.test(text)) return "quota";
  if (/safety|blocked|response-error/.test(text)) return "blocked";
  if (/fetch|network|offline|failed to fetch/.test(text)) return "network";
  return "other";
}
