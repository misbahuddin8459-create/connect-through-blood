# Implementation Plan — Connect Through Blood (MVP)

## Phase 1: Project Scaffolding, Database & Core Domain Engine [checkpoint: be04d92]
- [x] Task: Initialize Next.js App Router, TypeScript, Tailwind CSS, ESLint, Vitest, and Playwright foundation [08d8b4e]
    - [x] Configure Next.js (App Router, strict TypeScript), Tailwind CSS, and ESLint/Prettier rules aligned with `conductor/code_styleguides/`
    - [x] Configure Vitest + React Testing Library (`npm test`) and Playwright test harness
- [x] Task: Configure SQLite database schema with Prisma and idempotent seed script [8b9a235]
    - [x] Define `BloodRequest`, `Donor`, and `MatchResponse` models and enums in `prisma/schema.prisma`
    - [x] Create and run initial database migration and build `prisma/seed.ts` with realistic urgent requests and voluntary donors
- [x] Task: Build ABO/Rh blood compatibility and donor eligibility domain module (TDD) [be04d92]
    - [x] Write failing unit tests covering all 64 donor-recipient compatibility pairs and 90-day donation cooldown rules
    - [x] Implement compatibility lookup, universal donor/recipient helpers, and eligibility calculator in `src/lib/blood.ts`
    - [x] Verify unit tests pass with >80% coverage
- [x] Task: Phase Verification & Checkpoint (Refer to workflow.md)

## Phase 2: Backend API Routes & Hybrid Help Chatbot Engine [checkpoint: bb9b555]
- [x] Task: Implement Zod validation schemas and `/api/requests` + `/api/requests/[id]` endpoints (TDD) [5ae1785]
    - [x] Write failing integration tests for filtering (`bloodGroup`, `urgency`, `city`, `compatibleFor`), creation validation, and status transitions (`OPEN`, `MATCHED`, `FULFILLED`)
    - [x] Implement Zod schemas and `GET`/`POST`/`PATCH` route handlers
    - [x] Verify all tests pass
- [x] Task: Implement `/api/donors`, `/api/donors/[id]`, and `/api/matches` endpoints (TDD) [4c0d5b0]
    - [x] Write failing integration tests for donor listing, registration, availability toggles, and recording donor-to-request matches
    - [x] Implement route handlers with transactional match creation
    - [x] Verify all tests pass
- [x] Task: Implement hybrid help chatbot engine and `/api/chat` endpoint (TDD) [bb9b555]
    - [x] Write failing tests for compatibility Q&A, eligibility rules, route-aware navigation suggestions, live urgent-request lookup, and optional LLM fallback handling
    - [x] Implement deterministic domain engine, optional `OPENAI_API_KEY` / `GEMINI_API_KEY` adapter, and `/api/chat` handler
    - [x] Verify all tests pass with >80% coverage
- [x] Task: Phase Verification & Checkpoint (Refer to workflow.md)

## Phase 3: Bespoke Design System, Parallax Engine & Global Chatbot UI [checkpoint: e209bbb]
- [x] Task: Configure editorial typography, five-gradient CSS token system, and shared multi-page shell (TDD) [bd8d82f]
    - [x] Write failing component tests for header active-route links, mobile menu drawer, and zero-fee charter footer
    - [x] Implement `next/font` typography, five semantic CSS gradient tokens, custom SVG brand mark, responsive navbar, and footer
    - [x] Verify tests pass
- [x] Task: Build GPU-accelerated multi-layer parallax engine (`ParallaxSection`, `ParallaxLayer`) (TDD) [4021475]
    - [x] Write failing tests verifying depth transform calculations and `prefers-reduced-motion: reduce` disablement
    - [x] Implement `requestAnimationFrame` + IntersectionObserver scroll-linked parallax components
    - [x] Verify tests pass
- [x] Task: Build persistent Alive-Assist floating help chatbot drawer across all routes (TDD) [e209bbb]
    - [x] Write failing component tests for launcher toggle, `Esc` close, route-specific quick prompts, deep-links, and `/api/chat` message exchange
    - [x] Implement accessible floating launcher and slide-over chatbot drawer with `#3494e6 → #ec6ead` accents and medical disclaimer
    - [x] Verify tests pass
- [x] Task: Phase Verification & Checkpoint (Refer to workflow.md)

## Phase 4: Multi-Page User Journeys (All 6 Pages) [checkpoint: 8fea366]
- [x] Task: Build Home page (`/`) with Crimson Pulse parallax hero, live impact metrics, urgent ticker, and Warm Gratitude stories (TDD) [f4e19c6]
    - [x] Write failing tests for live stats rendering, urgent ticker links, and dual donor/recipient CTAs
    - [x] Implement bespoke Home page with layered parallax contours and `#200122 → #6f0000` / `#ffafbd → #ffc3a0` bands
    - [x] Verify tests pass
- [x] Task: Build Find Blood directory (`/find-blood`) with multi-criteria filters, consent-gated contact reveal, and match/fulfill workflows (TDD) [1e26908]
    - [x] Write failing tests for filtering, consent-gated contact reveal, responding as donor, and marking requests fulfilled
    - [x] Implement `/find-blood` with Trust Bridge (`#4568dc → #b06ab3`) parallax header and tabbed Requests/Donors views
    - [x] Verify tests pass
- [x] Task: Build Become a Donor (`/become-donor`) and Post Urgent Request (`/post-request`) pages (TDD) [949ccfe]
    - [x] Write failing tests for interactive eligibility check, donor registration submission, request validation, and live compatible-donor preview
    - [x] Implement both pages with layered parallax sections and real SQLite persistence
    - [x] Verify tests pass
- [x] Task: Build Compatibility Hub (`/compatibility`) and About & Safety Charter (`/about`) pages (TDD) [8fea366]
    - [x] Write failing tests for the interactive 8x8 compatibility matrix and safety charter sections
    - [x] Implement `/compatibility` (Vital Clarity `#43c6ac → #191654` parallax showcase + interactive matrix + recovery timeline) and `/about` (zero-fee comparison + peer safety checklist)
    - [x] Verify tests pass
- [x] Task: Phase Verification & Checkpoint (Refer to workflow.md)

## Phase 5: End-to-End Verification, Accessibility & Production Polish [checkpoint: 2c2fd80]
- [x] Task: Build and run Playwright E2E test suite across all 6 pages, parallax layers, CRUD flows, and chatbot [2c2fd80]
    - [x] Write E2E specs covering desktop (`1440px`) and mobile (`375px`) viewports, zero console errors, parallax scroll behavior, DB-backed flows, and chatbot interactions
    - [x] Run Playwright suite and resolve any layout, contrast, or motion regressions
- [x] Task: Final quality gate verification [2c2fd80]
    - [x] Run `npm run lint`, `npx tsc --noEmit`, `CI=true npm test` (>80% coverage), and `npm run build`
- [x] Task: Phase Verification & Checkpoint (Refer to workflow.md)
