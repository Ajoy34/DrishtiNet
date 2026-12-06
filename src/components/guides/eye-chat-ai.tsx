"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { ChatSession } from "firebase/ai";
import { AlertTriangle, MapPin, Phone, RotateCcw, SendHorizontal, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/layout/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { aiUi as ui, ui as guidedUi } from "@/content/eye-check";
import { href, type Locale } from "@/i18n/config";
import { classifyAiError, hasDangerSign, MAX_CHARS, MAX_QUESTIONS, startEyeChat, type AiErrorKind } from "@/lib/ai/eye-chat";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "model"; text: string };

/** **bold** inside a line. Plain text only: model output is never rendered as HTML. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/** Minimal markdown: paragraphs, "- " / "* " / "1. " bullets, **bold**, "#" headings as bold lines. */
function Rich({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      blocks.push(
        <ul key={`l${blocks.length}`} className="list-disc space-y-1 pl-5">
          {list.map((li, i) => (
            <li key={i}>{inline(li)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      list.push(bullet[1]);
      continue;
    }
    flush();
    if (!line) continue;
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    blocks.push(
      <p key={`p${blocks.length}`} className={heading ? "font-semibold" : undefined}>
        {inline(heading ? heading[1] : line)}
      </p>,
    );
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

/** Free-text eye chat with Gemini (Firebase AI Logic). Danger words are checked locally first. */
export function EyeChatAI({ locale }: { locale: Locale }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AiErrorKind | null>(null);
  const [danger, setDanger] = useState(false);
  const chat = useRef<ChatSession | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const asked = msgs.filter((m) => m.role === "user").length;
  const atLimit = asked >= MAX_QUESTIONS;

  useEffect(() => {
    if (msgs.length) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs]);

  async function send(text: string) {
    const q = text.trim().slice(0, MAX_CHARS);
    if (!q || busy || atLimit) return;
    setError(null);
    setInput("");
    if (hasDangerSign(q)) setDanger(true);
    setMsgs((m) => [...m, { role: "user", text: q }, { role: "model", text: "" }]);
    setBusy(true);
    try {
      chat.current ??= await startEyeChat();
      const result = await chat.current.sendMessageStream(q);
      let acc = "";
      for await (const chunk of result.stream) {
        acc += chunk.text();
        const now = acc;
        setMsgs((m) => [...m.slice(0, -1), { role: "model", text: now }]);
      }
      if (!acc.trim()) throw new Error("blocked: empty response");
    } catch (e) {
      // Drop the empty reply bubble; a failed turn is not kept in the session history either.
      setMsgs((m) => (m.at(-1)?.role === "model" && !m.at(-1)?.text ? m.slice(0, -1) : m));
      setError(classifyAiError(e));
      chat.current = null;
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function restart() {
    chat.current = null;
    setMsgs([]);
    setError(null);
    setDanger(false);
    setInput("");
  }

  return (
    <div className="space-y-4 rounded-2xl border-2 border-primary/20 bg-card p-4 shadow-sm md:p-6">
      {danger ? (
        <div role="alert" className="space-y-2 rounded-xl border-2 border-destructive bg-destructive/10 p-4">
          <p className="flex items-center gap-2 font-bold text-destructive">
            <AlertTriangle aria-hidden="true" className="size-5" />
            {ui.dangerTitle[locale]}
          </p>
          <p className="text-sm">{ui.dangerBody[locale]}</p>
          <div className="flex flex-wrap gap-2">
            <a href="tel:999" className={buttonVariants({ size: "sm", className: "bg-destructive text-white hover:bg-destructive/90" })}>
              <Phone aria-hidden="true" />
              {guidedUi.call999[locale]}
            </a>
            <Link href={`${href(locale, "/find-a-shop")}/?mode=near`} className={buttonVariants({ size: "sm", variant: "outline", className: "h-auto min-h-8 py-1.5 whitespace-normal" })}>
              <MapPin aria-hidden="true" />
              {guidedUi.findNear[locale]}
            </Link>
          </div>
        </div>
      ) : null}

      <div className="space-y-4" aria-live="polite">
        <div className="flex items-start gap-2.5">
          <LogoMark className="mt-0.5 size-8" />
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 shadow-sm">{ui.hello[locale]}</div>
        </div>

        {msgs.length === 0 ? (
          <div className="flex flex-wrap gap-2 pl-10">
            {ui.examples[locale].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => void send(ex)}
                className="min-h-11 rounded-full border-2 border-primary/30 bg-card px-4 py-2 text-left text-sm font-medium transition hover:border-primary hover:bg-secondary"
              >
                {ex}
              </button>
            ))}
          </div>
        ) : null}

        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 whitespace-pre-wrap text-primary-foreground shadow-sm">{m.text}</div>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-2.5">
              <LogoMark className="mt-0.5 size-8" />
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 shadow-sm">
                {m.text ? (
                  <Rich text={m.text} />
                ) : (
                  <span className="flex gap-1 py-1.5" role="status" aria-label={guidedUi.thinking[locale]}>
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="size-2 rounded-full bg-primary/60 motion-safe:animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                )}
              </div>
            </div>
          ),
        )}

        {error ? (
          <p role="alert" className="rounded-xl border border-cta bg-cta/15 p-3 text-sm">
            {ui.errors[error][locale]}
          </p>
        ) : null}
        {atLimit ? <p className="rounded-xl bg-muted p-3 text-sm">{ui.limit[locale]}</p> : null}
      </div>

      <form onSubmit={onSubmit} className="flex items-end gap-2">
        <label className="sr-only" htmlFor="eye-chat-input">
          {ui.placeholder[locale]}
        </label>
        <textarea
          id="eye-chat-input"
          rows={2}
          maxLength={MAX_CHARS}
          value={input}
          disabled={atLimit}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(input);
            }
          }}
          placeholder={ui.placeholder[locale]}
          className="min-h-12 flex-1 resize-none rounded-xl border-2 border-input bg-background px-3 py-2 text-base outline-none focus-visible:border-primary"
        />
        <Button type="submit" size="lg" disabled={busy || atLimit || !input.trim()} aria-label={ui.send[locale]}>
          <SendHorizontal aria-hidden="true" />
          <span className="hidden sm:inline">{ui.send[locale]}</span>
        </Button>
      </form>

      <div ref={endRef} className="flex flex-wrap items-start justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <p className="flex max-w-prose gap-1.5">
          <Sparkles aria-hidden="true" className="size-3.5 shrink-0 translate-y-0.5" />
          {ui.notice[locale]}
        </p>
        {msgs.length ? (
          <Button variant="ghost" size="sm" onClick={restart}>
            <RotateCcw aria-hidden="true" />
            {guidedUi.restart[locale]}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** Switch between the AI chat and the guided questions. */
export function EyeCheckModes({ locale, guided }: { locale: Locale; guided: ReactNode }) {
  const [mode, setMode] = useState<"ai" | "guided">("ai");
  const tabs = [
    { id: "ai" as const, label: ui.tabAi[locale], badge: ui.beta[locale] },
    { id: "guided" as const, label: ui.tabGuided[locale] },
  ];
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label={ui.tabAi[locale]} className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`tab-${t.id}`}
            aria-selected={mode === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setMode(t.id)}
            className={cn(
              "flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
              mode === t.id ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {t.badge ? <span className="rounded-full bg-cta px-2 py-0.5 text-[0.7rem] text-cta-foreground">{t.badge}</span> : null}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-ai" aria-labelledby="tab-ai" hidden={mode !== "ai"}>
        <EyeChatAI locale={locale} />
      </div>
      <div role="tabpanel" id="panel-guided" aria-labelledby="tab-guided" hidden={mode !== "guided"}>
        {guided}
      </div>
    </div>
  );
}
