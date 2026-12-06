@AGENTS.md

# DrishtiNet (দৃষ্টিনেট) — project notes

Bangladesh eye-care network. Repo: github.com/Ajoy34/DrishtiNet · Live: https://ajoy34.github.io/DrishtiNet/
· Firebase project: `drishtinet`.

The full product spec is in [docs/BUILD_SPEC.md](docs/BUILD_SPEC.md). Read it before starting a phase.
Build in phases (§8) and stop for review after each. Current status: **Phase 4 (supply store) built.** Next: Phase 5 (later items).

## Hard rules (from spec §9)
- Never invent statistics, testimonials, doctor names, partner shops or camp results. Use clearly-labelled placeholders.
- No medical advice beyond general, disclaimed information. Article bodies stay `TODO` until a doctor reviews them.
- Never call the device approved, certified or diagnostic.
- No payment gateway in v1.
- No secrets in code. Every env var is documented in `.env.example`. The Admin SDK lives only in `scripts/` (Node), never in `src/`.
- Never deploy open Firestore/Storage rules.
- Every UI string lives in `messages/bn.json` + `messages/en.json`. Bangla is the default locale.

## Hosting: static export on GitHub Pages (team decision; replaces Vercel / App Hosting)
- `output: "export"`, `trailingSlash: true`, `images.unoptimized`, `basePath` from `NEXT_PUBLIC_BASE_PATH`
  ("/DrishtiNet" in CI, empty locally). Use `next/link` / `next/image` so the base path is added for you.
- **Not available:** proxy/middleware, route handlers, server actions, cookies/headers, ISR, `cacheComponents`.
  Every route under a dynamic segment needs `generateStaticParams`. Data that changes after the build
  (shops, visits, camps) is fetched in Client Components with the Firebase client SDK.
- `public/index.html` sends `/` to `/bn/` (or the language saved in the `NEXT_LOCALE` cookie).
- `scripts/flatten-segments.mjs` runs as `postbuild`: Next 16.5 writes prefetch payloads in nested folders
  but the router asks for flat names; without it client-side navigation shows an empty page.
- Deploy: `.github/workflows/deploy.yml` on push to `main` (also runs the rule tests with Java 21).
- Public Firebase web config for production is in `.env.production` (committed; public values only).

## Phase 2 layout (public site)
- Pages: `src/app/[lang]/…` (home, find-a-shop, shops/[slug], shop (browser fallback), doctor-visits, eye-health,
  treatments, research, device, eye-camps, support-us, partner, partner/apply, about, contact, legal pages).
- Data: `src/lib/data/build-time.ts` (Firestore REST at build, public data only, never fails the build) and
  `src/lib/data/client.ts` (browser; import it lazily with `await import(...)`). `normalise.ts` turns both into
  the shapes in `types.ts`. Form writes are in `client.ts` and must match `firestore.rules` field lists exactly.
- Shop pages: static for shops approved at build time; newer ones use `/shop/?s=<slug>`. `global-not-found.tsx`
  (GitHub Pages 404.html) redirects `/<lang>/shops/<slug>/` there. A nightly CI build adds the static pages.
- Content in the repo: articles `src/content/eye-health/*.mdx` + `index.ts` (all drafts until a doctor reviews;
  drafts are noindex and left out of the sitemap), publications `src/content/publications.ts`.
- Strings were added with `scripts/i18n/phase2_part*.py` + `merge.py`; edit `messages/*.json` directly from now on.

## Visual refresh, DrishtiMart, near-me map (after Phase 4)
- Photos: `src/content/photos.ts` (Unsplash License, hotlinked, credited by `<Photo>`); they are illustrative,
  never presented as DrishtiNet camps. Replace with the team's own photos when available.
- Home facts: `src/content/facts.ts`, each checked against its source. Never add an unsourced number.
- Motion: `<Reveal>` / `<CountUp>` in `src/components/site/motion.tsx`; content stays visible without JS and
  for reduced-motion users.
- Near me: `public/data/eyecare-bd.json` is a snapshot of OpenStreetMap eye-care places inside Bangladesh
  (`scripts/fetch-osm-eyecare.mjs`, filtered with `scripts/bd-outline.json`), refreshed daily by
  `.github/workflows/refresh-eyecare.yml`. Live Overpass (`src/lib/osm.ts`) is only a fallback.
- DrishtiMart `/mart`: `martItems` (public read, admin write) and `martOrders` (public create, validated).
  Sample listings are flagged `isSample` and badged. No medicines are listed: medicine requests go to the
  `enquiries` inbox (topic `medicine`) for a licensed pharmacy partner. "Most affordable" is not claimed.

## Eye-problem helper and AI chat (/eye-check)
- Guided questions: rule-based, `src/content/eye-check.ts` (`assess`), tests in `tests/unit/eye-check.test.ts`. Draft until an eye doctor reviews it.
- AI chat: Firebase AI Logic, Gemini Developer API (free tier, Spark). Code in `src/lib/ai/eye-chat.ts` (system prompt, local danger-word check, error mapping) and `src/components/guides/eye-chat-ai.tsx`. Shown only when `NEXT_PUBLIC_GEMINI_MODEL` is set (`.env.production`: `gemini-3.5-flash-lite`; check https://firebase.google.com/docs/ai-logic/models for retirements).
- AI Logic enforces App Check. Web app registered with reCAPTCHA Enterprise ("Fraud Defense") key `NEXT_PUBLIC_RECAPTCHA_ENTERPRISE_SITE_KEY`, allowed domain ajoy34.github.io only, so the AI chat fails on localhost unless an App Check debug token is added. AI monitoring is off (no chat logging); privacy policy has an "AI eye chat" section.

## Stack facts that differ from the spec or from older Next.js
- **Next.js 16.5.** Read `node_modules/next/dist/docs/` before using an API you have not checked.
- **i18n uses Next's built-in pattern, not `next-intl`**: routes live under `src/app/[lang]/`, `getDictionary()` / `getLocale()` in `src/i18n/dictionaries.ts` read the locale with `next/root-params`. Client components receive strings as props.
- **shadcn/ui** is set up with the `base-nova` style (Base UI primitives) and the `cn` package. Buttons are enlarged for 44px+ tap targets; `variant="cta"` is the warm accent.
- Brand, contact and partnership model (`commission`) are in `src/config/site.ts`. Logo: `src/components/layout/logo.tsx` (`LogoMark`, `Wordmark`); favicon copy in `src/app/icon.svg`.

## Decisions
- **Public forms write from the browser** (appointments, camp registrations, funding enquiries, shop applications).
  `firestore.rules` is the validation layer: exact field lists, types, lengths, BD mobile format, fixed status,
  `createdAt == request.time`. Spam protection is Firebase App Check (reCAPTCHA v3), enforced in the console.
  Supply-order creation is defined in Phase 4.
- **Auth is client-side only.** Firebase Auth persists the session; `src/lib/auth/client-session.ts` keeps a
  localStorage hint so the Auth SDK loads only for people who signed in on that device. First sign-in creates
  `users/{uid}` (rules allow role "user" only). Dashboards (Phase 3) guard in the browser; rules enforce.
- Roles: the Auth custom claim `role` if set, else `users/{uid}.role` (Spark plan: no Cloud Functions to set
  claims). Only admins change `users/{uid}.role` (Admin → Users). The first admin was made by editing that field in
  the Firebase console. Approving an application gives the applicant `shop_owner` but never downgrades an admin.
- Owner dashboard `/dashboard/shop`, admin `/dashboard/admin` (client-rendered; `RequireRole` only decides what to
  show — firestore.rules is the protection). Dashboard data: `src/lib/data/dashboard.ts`.
- Deploying rules: no `firebase login` on this machine; rules were published by pasting `firestore.rules` into the
  console Rules editor. Do that after every rules change (CI tests them first).
- Stats counters, `status`, `verified`, `slug`, `nextDoctorVisit` are admin-only fields.
- The trade licence number is kept in `shops/{id}/private/details`, not on the public shop doc.
- Upazila lists are empty until imported from a verified source (`npm run import:upazilas`).

## Commands
- `npm run dev` — app on :3000 (needs emulators running for auth/data).
- `npm run emulators` — Auth, Firestore, Storage emulators + UI on :4000 (project `demo-bd-eyecare`). **Needs Java 21+.**
- `npm run seed` — locations, services, treatments, 3 DEMO shops into the emulator. `-- --remove-demo` deletes them.
- `npm run set-role -- --phone 017XXXXXXXX --role admin`
- `npm run check` — lint + typecheck + unit tests + static build. Run after every phase.
- `npm run test:rules` — Firestore/Storage rule tests against the emulator (Java 21+; also runs in CI).
- On Windows Git Bash, prefix base-path builds with `MSYS_NO_PATHCONV=1` or the path gets mangled.
