# দৃষ্টিনেট · DrishtiNet — Bangladesh Eye-Care Network

Bilingual (বাংলা / English) platform that connects eye shops across Bangladesh: find a shop,
see visiting-doctor schedules, learn about eye health, join free eye camps, and support our research.

Live site: https://ajoy34.github.io/DrishtiNet/ (GitHub Pages) · Firebase project: `drishtinet`

Spec: [docs/BUILD_SPEC.md](docs/BUILD_SPEC.md) · Notes for contributors and AI agents: [CLAUDE.md](CLAUDE.md)

## How it is hosted

The site is a **static export** (`next build` → `out/`) served by GitHub Pages. There is no server:
pages are built ahead of time, and live data (shops, doctor visits, camps, forms) is read and
written in the browser with the Firebase client SDK. **Firestore and Storage security rules are
what protect the data**, so every rule change needs a test in `tests/rules/`.

Every push to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):
lint → type-check → unit tests → security-rule tests (emulators, Java 21) → build → deploy.

## Run it locally

Requirements: Node 20+. The Firebase emulators (local sign-in and data) also need **Java 21+**;
without it the pages still run, and the rule tests run in GitHub Actions instead.

```bash
npm install
cp .env.example .env.local     # defaults point at the local emulators
npm run emulators              # terminal 1 (Java 21+): Auth + Firestore + Storage, UI at http://localhost:4000
npm run seed                   # terminal 2: reference data + 3 DEMO shops
npm run dev                    # terminal 2: http://localhost:3000/bn
```

Sign in at `/bn/sign-in` with any phone number, e.g. `01712345678`. In the emulator no SMS is sent:
the code appears in the emulator terminal and in the Auth tab of the emulator UI.

Make yourself an admin, then sign out and sign in again:

```bash
npm run set-role -- --phone 01712345678 --role admin
```

## Checks

```bash
npm run check        # lint + type-check + unit tests + static build
npm run test:rules   # security-rule tests (starts the emulators, Java 21+)
```

## One-time setup for the live site

1. **GitHub → repo Settings → Pages → Source: "GitHub Actions".**
2. **Firebase console → Project settings → Your apps → add a Web app**, then paste its
   `apiKey`, `messagingSenderId` and `appId` into [.env.production](.env.production) (public values).
3. **Authentication → Sign-in method:** enable Phone and Google.
   **Authentication → Settings → Authorized domains:** add `ajoy34.github.io`.
4. **Firestore:** create the database, then deploy the rules and indexes:
   `npx firebase login` and `npx firebase deploy --only firestore:rules,firestore:indexes`
   **Storage** (shop photos, camp galleries) needs the Blaze plan for new projects; deploy `storage` once it exists.
5. **App Check:** register the web app with reCAPTCHA v3, put the site key in `.env.production`,
   and enforce App Check for Firestore before the public forms go live (Phase 2).
6. Demo shops are only seeded into the emulator. Never seed them into `drishtinet`.
