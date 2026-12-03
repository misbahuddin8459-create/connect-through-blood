# Technology Stack — Connect Through Blood

## Language & Runtime
- **Language:** TypeScript (strict mode) across both frontend and backend for shared domain types (blood groups, compatibility rules, donor/request schemas).
- **Runtime:** Node.js (v24.x) with `npm`.

## Frontend & Multi-Page Architecture
- **Framework:** Next.js (App Router) + React — provides dedicated, fast multi-page routes (`/`, `/find-blood`, `/become-donor`, `/post-request`, `/compatibility`, `/about`), server-rendered SEO metadata, and seamless client navigation.
- **Styling & Design System:** Tailwind CSS paired with custom CSS tokens and gradient layers for the five signature brand gradients (`#200122` → `#6f0000`, `#4568dc` → `#b06ab3`, `#43c6ac` → `#191654`, `#ffafbd` → `#ffc3a0`, and `#3494e6` → `#ec6ead`) and bespoke editorial typography via `next/font`.
- **Parallax & Motion:** Custom `requestAnimationFrame` / IntersectionObserver GPU-composited parallax layer engine (driving CSS transforms smoothly at 60fps across every page) paired with `framer-motion` for coordinated transitions and strict `prefers-reduced-motion` compliance.

## Backend, Database & Chatbot
- **API Layer:** Next.js Route Handlers (`/api/requests`, `/api/donors`, `/api/matches`, `/api/chat`) with Zod schema validation.
- **Database & ORM:** SQLite via Prisma ORM for zero-config local development and clean schema migrations (portable to PostgreSQL in production).
- **Help Chatbot:** Context-aware `/api/chat` service combining a deterministic blood-compatibility, eligibility, and navigation engine (guaranteed to work offline/without external keys) with optional LLM provider support via environment configuration.

## Testing, Linting & Verification
- **Unit & Integration Testing:** Vitest + React Testing Library.
- **End-to-End Testing:** Playwright (multi-page navigation, donor/request workflows, parallax scroll behavior, and chatbot interactions).
- **Code Quality:** ESLint, Prettier, and strict TypeScript type-checking (`tsc --noEmit`).
