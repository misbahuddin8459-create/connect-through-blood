# Specification — Connect Through Blood (MVP)

## 1. Overview
**Connect Through Blood** is a multi-page Next.js + TypeScript web application that directly connects people in urgent need of blood with voluntary donors—eliminating commercial blood purchase fees and blood bank intermediary charges. The MVP delivers six bespoke, editorial-grade pages unified by layered GPU-accelerated parallax animations, a semantic five-gradient color system (`#200122 → #6f0000`, `#4568dc → #b06ab3`, `#43c6ac → #191654`, `#ffafbd → #ffc3a0`, `#3494e6 → #ec6ead`), SQLite/Prisma persistence with realistic seed data, and a persistent hybrid help chatbot across every route.

## 2. Functional Requirements

### 2.1 Multi-Page Architecture & Navigation Shell
- Dedicated Next.js App Router pages:
  1. `/` — **Home**: Layered Crimson Pulse (`#200122 → #6f0000`) parallax hero, live impact metrics from SQLite, urgent request ticker, zero-fee mission breakdown, and Warm Gratitude (`#ffafbd → #ffc3a0`) community stories band.
  2. `/find-blood` — **Find Blood & Urgent Directory**: Trust Bridge (`#4568dc → #b06ab3`) parallax banner, tabbed views for **Urgent Requests** and **Available Donors**, live multi-criteria filtering (blood group, urgency, city, compatible-only toggle), consent-gated direct contact reveal, donor response submission, and request fulfillment status updates.
  3. `/become-donor` — **Become a Donor**: Interactive eligibility pre-check (age, weight, 90-day cooldown check), voluntary donor registration form, and availability status management.
  4. `/post-request` — **Post Urgent Request**: Validated request form (patient/requester info, required blood group, units needed, urgency level, hospital, city, consent-gated contact) with live compatible-donor count preview upon submission.
  5. `/compatibility` — **Compatibility & Education Hub**: Vital Clarity (`#43c6ac → #191654`) parallax showcase, interactive ABO/Rh blood-type compatibility matrix (click any donor or recipient group to highlight exact matches), donation prep/recovery timeline, and myth-vs-fact cards.
  6. `/about` — **About, Safety & Zero-Fee Charter**: Transparent fee-elimination comparison, peer-to-peer safety verification guidelines, and privacy commitments.
- Persistent responsive top navigation bar with active-route indicators, mobile navigation drawer, and footer charter.

### 2.2 Multi-Layer Parallax Engine
- Reusable GPU-accelerated `ParallaxLayer` / `ParallaxSection` system built on `requestAnimationFrame`, `IntersectionObserver`, and `transform: translate3d(...)` across **all six pages** (background gradient meshes, SVG organic contours, midground depth cards, and foreground editorial headings).
- Automatically disables scroll translation when `@media (prefers-reduced-motion: reduce)` is enabled while preserving full visual hierarchy.

### 2.3 Persistent Hybrid Help Chatbot (`/api/chat`)
- Floating Alive Assist (`#3494e6 → #ec6ead`) launcher and accessible slide-over chat drawer present on every page (`Esc` to close, proper focus handling, mobile-responsive).
- Context-aware starter prompts that adapt to the user's current route.
- **Hybrid Intelligence:**
  - Works out of the box offline using a deterministic domain engine covering ABO/Rh compatibility calculations, donor eligibility rules, zero-fee matching workflows, live database urgent-request summaries, and clickable deep-links to relevant app pages.
  - Supports optional LLM enhancement when `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured in `.env`, gracefully falling back to the deterministic engine on missing keys or upstream errors.
- Displays a clear non-clinical guidance disclaimer and emergency medical routing notice.

### 2.4 Backend API & Persistence (SQLite + Prisma)
- **Models:** `BloodRequest`, `Donor`, and `MatchResponse` with strict blood group (`A_POS`, `A_NEG`, `B_POS`, `B_NEG`, `AB_POS`, `AB_NEG`, `O_POS`, `O_NEG`) and urgency (`CRITICAL`, `URGENT`, `STANDARD`) schemas validated via Zod.
- **Endpoints:**
  - `GET /api/requests` & `POST /api/requests` (filterable listing + validated creation)
  - `PATCH /api/requests/[id]` (status updates: `OPEN`, `MATCHED`, `FULFILLED`)
  - `GET /api/donors` & `POST /api/donors` (filterable available donors + registration)
  - `PATCH /api/donors/[id]` (toggle donor availability)
  - `POST /api/matches` (log a donor response to a request and increment match state)
  - `POST /api/chat` (process user message + current route context)
- **Seed Data (`prisma/seed.ts`):** Idempotent seed script populating realistic urgent requests, verified voluntary donors, and sample matches so the app is immediately useful on first launch.

## 3. Non-Functional Requirements
- **Bespoke Craftsmanship:** Editorial typography via `next/font`, tabular numerals (`tabular-nums`), layered glass/ink surfaces with hairline borders, intentional gradient pairing, and WCAG AA contrast (including dark ink `#1a1025` on `#ffafbd → #ffc3a0` surfaces).
- **Performance:** Parallax animations strictly animate `transform` and `opacity` (60fps target, zero layout thrashing).
- **Code Quality & Testing:** Strict TypeScript (`tsc --noEmit`), ESLint compliance, >80% unit/integration test coverage (Vitest + React Testing Library) on blood compatibility logic, validation schemas, chatbot engine, and API route handlers, plus Playwright E2E smoke tests across pages.

## 4. Acceptance Criteria
1. All 6 routes render cleanly across desktop (`1440px`) and mobile (`375px`) viewports without horizontal overflow or console errors.
2. Each page exhibits multi-layer scroll parallax and respects `prefers-reduced-motion: reduce`.
3. Users can filter requests/donors on `/find-blood`, reveal consent-gated contact details, respond to a request, mark a request fulfilled, register a new donor on `/become-donor`, and post a new request on `/post-request` with changes persisted in SQLite.
4. Interactive compatibility matrix on `/compatibility` accurately resolves all 64 ABO/Rh donor-recipient combinations.
5. Help chatbot opens from any page, responds accurately to compatibility, eligibility, and navigation queries offline, and adapts starter prompts per route.
6. Automated unit/integration tests (`CI=true npm test`), lint (`npm run lint`), typecheck (`npx tsc --noEmit`), and production build (`npm run build`) all pass.

## 5. Out of Scope (Deferred to Future Tracks)
- User account passwords / OAuth login sessions.
- Live third-party SMS/email OTP delivery.
- Interactive external map tile APIs (Google Maps / Mapbox).
- Payment gateways (explicitly excluded by the zero-fee charter).
