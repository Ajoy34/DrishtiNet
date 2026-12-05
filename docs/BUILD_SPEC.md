# Build Prompt — Bangladesh Eye-Care Network Platform

> Source specification for this project, as supplied by the team. `[PLACEHOLDER]` values are
> tracked in `src/config/site.ts` and §10 below. Deviations made during the build are listed in
> `CLAUDE.md` under "Decisions".

---

## 0. Project in one paragraph

Build a bilingual (Bangla + English) web platform, **[BRAND NAME]**, that connects eye shops across Bangladesh.
Shops sell prescription glasses, fashion eyewear and contact lenses, and many host visiting eye doctors.
**Users** come to learn about eye health, find nearby shops, and see which shop offers which service or doctor visit.
**Shop owners** list their shop under the [BRAND NAME] network, get more customers, and buy frames, lenses and equipment from us.
The site also presents our research (BD Eye-Doc), our low-cost eye-examination device prototype, our free eye camps, and a way to support our R&D with funding.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 14+ (App Router, TypeScript)** | SEO for articles and shop pages, one codebase for frontend + API |
| Styling | **Tailwind CSS + shadcn/ui** | Fast, consistent UI |
| Database | **Firebase Cloud Firestore** | Free Spark tier to start, real-time updates, scales automatically |
| Auth | **Firebase Authentication** (phone OTP + Google/email) | Phone login suits Bangladeshi users |
| File storage | **Firebase Storage** | Shop photos, camp galleries, product images |
| Server logic | **Firebase Admin SDK** in Next.js server actions / route handlers; Cloud Functions only where needed (triggers, notifications) | Keep secrets server-side |
| Geo search | **geofire-common** (geohash on each shop) | Firestore has no built-in "near me" query |
| Maps | **Leaflet + OpenStreetMap** | Free; no Google Maps billing |
| i18n | `next-intl` | Bangla (`bn`) default, English (`en`) toggle |
| Fonts | Hind Siliguri / Noto Sans Bengali + Inter | Proper Bangla rendering |
| Content (articles) | MDX files in repo for v1 | Simple; migrate to a CMS later |
| Hosting | Vercel or **Firebase App Hosting** | Both support Next.js SSR |
| Forms / email | Resend (from a server action) or Firebase "Trigger Email" extension | Contact, camp registration, shop applications |

Mobile-first. Most users in Bangladesh will be on low-end Android phones over mobile data: keep pages light, lazy-load images, target Lighthouse ≥ 90 on mobile.

---

## 2. User roles

1. **Visitor** — browse, no login.
2. **Registered user** — save shops, book a doctor-visit slot, register for camps.
3. **Shop owner (partner)** — manage own shop profile, services, doctor schedule, product orders from us.
4. **Admin ([BRAND NAME] team)** — approve shops, manage articles, camps, research page, product catalogue, orders, funding enquiries.

---

## 3. Site map

```
/                         Home
/find-a-shop              Search + map (filter by district, upazila, service, doctor available)
/shops/[slug]             Shop profile page
/doctor-visits            Upcoming doctor visit schedule across shops
/eye-health               Knowledge hub (list)
/eye-health/[slug]        Article page
/treatments               Advanced eye treatment info + where each is available
/research                 BD Eye-Doc paper + other publications
/device                   Low-cost eye-examination device prototype
/eye-camps                Free eye camp list + registration
/support-us               Funding / partnership for research & development
/partner                  "List your shop" landing page for owners
/partner/apply            Shop application form
/dashboard/shop/*         Shop owner dashboard
/dashboard/admin/*        Admin dashboard
/about, /contact, /privacy, /terms, /medical-disclaimer
```

(All routes live under a locale prefix: `/bn/...` and `/en/...`.)

---

## 4. Page-by-page requirements

### 4.1 Home
- Hero: one-line mission + two buttons — **"Find an eye shop near me"** and **"List your shop"**.
- Quick search bar (district / service).
- Stats strip (partner shops, districts covered, camps held) — pull from DB, show nothing if zero; **never hard-code fake numbers**.
- Featured: next free eye camp, latest articles, research highlight card (BD Eye-Doc), device prototype teaser.
- Strip: "Support our research" CTA.

### 4.2 Find a shop
- Map (Leaflet) + list view side by side on desktop, toggle on mobile.
- Filters: division → district → upazila; services (prescription glasses, fashion frames, contact lenses, eye test, doctor visit, kids' eyewear); "doctor visiting this week"; open now.
- "Use my location" button (browser geolocation, ask permission, works without it too).
- Each result card: name, verified-partner badge, area, services icons, next doctor visit date, call button (`tel:` link), directions link.

### 4.3 Shop profile `/shops/[slug]`
- Photos, address, map pin, phone, WhatsApp link, opening hours.
- Services offered + price range (optional, owner-entered).
- Visiting doctor schedule (doctor name, qualification, BMDC reg. no., date, time, fee) + "Request appointment" form.
- Verified-partner badge if approved by admin.
- No user reviews in v1 (avoid fake-review problems); add moderated reviews in a later phase.

### 4.4 Eye-health knowledge hub
- Categories: eye protection (screen use, sunlight, dust), children's eyes, common conditions (refractive error, cataract, glaucoma, diabetic retinopathy, conjunctivitis), contact lens care, when to see a doctor.
- Every article: author, medically reviewed by (name + credentials), last-reviewed date, Bangla + English versions.
- Footer on every article: *"This is general information, not a diagnosis. Please see a qualified eye doctor."*
- Seed 6–8 articles as MDX placeholders with clear `TODO: content to be written and reviewed by a doctor` markers. **Do not invent medical claims.**

### 4.5 Treatments
- One card per advanced treatment (e.g. cataract surgery, LASIK, glaucoma management, retina care).
- Each card: plain-language explanation, who it's for, and **"Shops/clinics in our network offering this"** (query from DB).

### 4.6 Research page `/research`
- **Title:** BD Eye-Doc: When Computer Vision Meets Conversational AI for Scalable Eye Disease Screening in Bangladesh
- **Venue:** 2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN), Chittagong, Bangladesh, 16–18 April 2026
- **Published in IEEE Xplore:** 11 June 2026
- **DOI:** 10.1109/QPAIN69676.2026.11546216 → `https://doi.org/10.1109/QPAIN69676.2026.11546216`
- **Authors:** [AUTHOR LIST]
- **Abstract:** [PASTE ABSTRACT — or a plain-language summary we write ourselves]
- Buttons: "Read on IEEE Xplore", "Copy citation" (BibTeX + APA generated from the data above).
- Optional: a simple diagram of the pipeline (image → CV model → conversational AI → screening result) — placeholder image slot.
- Data structure should allow adding more publications later.

### 4.7 Device prototype `/device`
- What it is: low-cost, low-resource eye-examination device for rural screening.
- Sections: the problem (few eye doctors outside cities), how the device works (placeholder), current stage (**prototype — not a certified medical device**), photos/video slot, roadmap, "Partner with us / pilot it" form.
- Clear label: *"Research prototype. Not yet approved for clinical diagnosis."*

### 4.8 Free eye camps `/eye-camps`
- Upcoming camps: date, location (map), partner shop/doctor, services (vision test, free glasses, referral), seats left.
- Registration form (name, phone, age group, area) — no NID or sensitive data.
- Past camps: photo gallery + numbers (entered by admin, real data only).
- "Host a camp in your area" request form (for schools, NGOs, union parishads).

### 4.9 Support us `/support-us`
- Message: we are seeking funding for research & development (device, AI screening, free camps).
- Funding tiers / uses (e.g. "sponsor a camp", "sponsor device units", "research grant partner") — editable by admin.
- **v1: enquiry form + contact details only** (organisation, name, email, amount range, message). No in-site payment.
- Transparency block: how funds are used, link to reports (placeholder).

### 4.10 Partner / list your shop `/partner`
- Benefits: listing on the network, more customers via search and map, verified badge, doctor-visit scheduling, supply of frames/lenses/equipment from [BRAND NAME], join free camps as a local partner.
- Partnership model: [FREE / MONTHLY FEE / COMMISSION — decide] — render from config.
- Application form: shop name, owner name, phone, trade licence no., address, district/upazila, services, photos, existing doctor arrangement.
- Application → admin review → approved → owner gets dashboard login.

### 4.11 Shop owner dashboard
- Edit profile, photos, hours, services, prices.
- Manage doctor visit schedule; see appointment requests (accept / decline, call customer).
- **Supply store:** browse [BRAND NAME] catalogue (frames, lenses, equipment), place order, see order status. v1 = order request + cash on delivery / bank transfer confirmation by admin.
- Simple analytics: profile views, call clicks, direction clicks, appointment requests.

### 4.12 Admin dashboard
- Approve/reject/suspend shops; set "verified".
- CRUD: articles, treatments, camps, publications, device page content, funding tiers, product catalogue.
- View: appointment requests, camp registrations, funding enquiries, supply orders (status pipeline).
- Export any list to CSV.

---

## 5. Firestore data model (starting point)

Firestore has no joins, so **denormalise what list pages need** (e.g. `district`, `services[]` and `nextDoctorVisit` on each shop document) and keep full detail in subcollections.

```
users/{uid}
  name, phone, email, role: "user" | "shop_owner" | "admin", createdAt
  (role is ALSO set as a Firebase Auth custom claim — rules check the claim, not this field)

shops/{shopId}
  ownerUid, slug, nameBn, nameEn, description, phone, whatsapp,
  address, division, district, upazila,
  location: GeoPoint, geohash,
  hours: map, services: [serviceKey], treatments: [treatmentKey],
  priceRanges: map<serviceKey, {min,max}>,
  photos: [url], status: "pending" | "approved" | "suspended",
  verified: bool, tradeLicenceNo (kept in shops/{id}/private/details),
  nextDoctorVisit: timestamp | null,           ← updated by Cloud Function
  stats: { views, calls, directions, appointments },
  createdAt
  └─ doctorVisits/{visitId}
       doctor: { name, qualification, bmdcRegNo, specialty },
       date, startTime, endTime, fee, slots
       └─ appointments/{apptId}
            userName, phone, note, status, createdAt, userUid?

services/{serviceKey}        nameBn, nameEn, icon
treatments/{treatmentKey}    slug, nameBn, nameEn, summaryBn, summaryEn
publications/{id}            title, venue, date, doi, authors, abstract, url
camps/{campId}               title, date, location: GeoPoint, address, partnerShopId,
                             services[], capacity, registeredCount, status
  └─ registrations/{regId}   name, phone, ageGroup, area, createdAt
products/{productId}         sku, name, category, description, wholesalePrice, stock, images[]
supplyOrders/{orderId}       shopId, ownerUid, items[], total, status, createdAt
fundingEnquiries/{id}        org, name, email, phone, amountRange, message, createdAt
shopApplications/{id}        all partner form fields + status, reviewedBy
locations/bd                 divisions → districts → upazilas
articles                     → MDX files in /content/eye-health (v1), not Firestore
```

**Cloud Functions (2nd gen)** — keep few:
- On `doctorVisits` write → recompute `shops/{id}.nextDoctorVisit`.
- On appointment / registration create → notify shop owner / admin.
- On shop application approved → create shop doc, set `shop_owner` custom claim.
- Scheduled daily → clear past `nextDoctorVisit`, close past camps.

Cloud Functions need the **Blaze** plan; set a **budget alert** in Google Cloud.

Seed: all 8 divisions, 64 districts and upazilas of Bangladesh, the service list, 3 demo shops clearly marked `DEMO` (delete before launch).

---

## 6. Non-functional requirements

- **Bangla first**: every UI string in `messages/bn.json` and `messages/en.json`; no hard-coded text.
- **SEO**: per-page metadata, Open Graph images, `sitemap.xml`, JSON-LD (`Optician`/`LocalBusiness` for shops, `ScholarlyArticle` for the paper, `Event` for camps).
- **Accessibility**: WCAG AA contrast, large tap targets, alt text, font-size toggle and high-contrast mode.
- **Performance**: next/image, static generation for articles/research, ISR for shop pages.
- **Security**: server-side validation (zod), rate-limit public forms, phone numbers never shown publicly except the shop's own business number.
- **Privacy**: collect minimum data; privacy policy page; no health data stored beyond what the user types in an appointment note.
- **Legal pages**: medical disclaimer, terms for partner shops, privacy policy (placeholders for a lawyer to review).

---

## 7. Design direction

- Calm, trustworthy, clinical-but-warm: white base, one deep teal/blue primary, one warm accent for CTAs.
- Eye/lens motif in the logo slot (placeholder SVG).
- Real photos only. Neutral placeholders until supplied; **no stock photos of fake "doctors" presented as ours**.
- Components: shop card, doctor-visit card, camp card, article card, stat tile, filter drawer (mobile).

---

## 8. Build phases — in order, stop for review after each

1. **Foundation** — repo, Next.js + Tailwind + shadcn, i18n, layout, header/footer, Firebase wiring (client + Admin SDK, emulators), rules + indexes, seed script, Auth (phone OTP + Google), admin custom-claim script.
2. **Public site (MVP)** — home, find-a-shop, shop profile, eye-health hub, treatments, research, device, eye camps, support-us, partner landing + application, legal pages.
3. **Dashboards** — shop owner and admin.
4. **Supply store** — catalogue, ordering, admin order pipeline, notifications.
5. **Later** — moderated reviews, online payments, AI screening chatbot demo, PWA, CMS.

After each phase: run lint + type-check + build, list what was done, what's placeholder, and what's needed.

---

## 9. Must NOT do

- Don't invent statistics, testimonials, doctor names, partner shops or camp results.
- Don't write medical advice beyond general, clearly-disclaimed information; mark article bodies as TODO for doctor review.
- Don't claim the device is approved, certified, or diagnostic.
- Don't add a payment gateway in v1.
- Don't hard-code secrets; use `.env.local`, documented in `.env.example`. The Admin service-account key never reaches the client bundle or the repo.
- Don't deploy Firestore rules that allow open read/write, even temporarily.

---

## 10. Placeholders to fill

- [x] Brand name: **DrishtiNet / দৃষ্টিনেট** · logo: designed in-house (`src/components/layout/logo.tsx`) · [ ] domain (GitHub Pages for now)
- [ ] `[AUTHOR LIST]` and abstract / plain-language summary for BD Eye-Doc
- [x] Partnership model: **commission** (rate and terms still to be written)
- [x] Firebase project ID: **drishtinet**
- [x] Contact phone 01533-033515 and email (in `src/config/site.ts`) · [ ] office address
- [ ] Device prototype description + photos
- [ ] First real camp details (if any)

**Hosting change:** the team chose GitHub Pages (static export) instead of Vercel / App Hosting.
See CLAUDE.md → "Hosting" for what that changes (no server actions; rules validate public forms).
