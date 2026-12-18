# Connect Through Blood

A full-stack voluntary blood donation and emergency blood request matching platform built with Next.js (App Router), TypeScript, Prisma, and PostgreSQL.

- **Live Demo:** https://connect-through-blood-six.vercel.app

## Features & Routes

- `/` — Platform overview
- `/find-blood` — Search and browse active blood requests
- `/post-request` — Submit an urgent blood request
- `/become-donor` — Register as a voluntary blood donor
- `/compatibility` — Blood group compatibility reference
- `/about` — Platform information
- `/api` — Next.js API handlers backed by Prisma

## Data Models (`prisma/schema.prisma`)

- `BloodRequest` (`BloodGroup`, `UrgencyLevel`, `RequestStatus`)
- `Donor` (blood group, city, availability, verified pledge)
- `MatchResponse` (links donor responses to blood requests)

## Tech Stack

- **Framework:** Next.js 15, React 19, TypeScript
- **Database & ORM:** PostgreSQL, Prisma (`@prisma/client`)
- **UI & Validation:** Tailwind CSS, Framer Motion, Lucide React, Zod
- **Testing:** Vitest, Testing Library, Playwright

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `DATABASE_URL` (plus optional `OPENAI_API_KEY` or `GEMINI_API_KEY` for the help chatbot).
3. Generate the Prisma client, push the schema, and seed data:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Run checks and tests:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run test:e2e
   ```
