/** AI chat switch, safe to import from server components (no Firebase import here). */
export const geminiModel = process.env.NEXT_PUBLIC_GEMINI_MODEL ?? "";
export const aiChatEnabled = geminiModel.length > 0;
