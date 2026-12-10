# Mahalla

Mobile-first civic PWA for the BuildGood Ramadan Buildathon (Social Good track): a neighborhood Janazah alert becomes a zone-verified, publicly documented 12-month care plan for the family left behind.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/mahalla run dev` — run the web app
- `pnpm test` — domain rule tests (Vitest)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`
- Optional env (live partner data; labelled fallbacks are served without them): `QF_CLIENT_ID`, `QF_CLIENT_SECRET` (Quran Foundation); `LAUNCHGOOD_API_URL` plus `LAUNCHGOOD_API_KEY` or `LAUNCHGOOD_TOKEN_URL` + `LAUNCHGOOD_CLIENT_ID` + `LAUNCHGOOD_CLIENT_SECRET`
- Demo logins: `judge@demo.app` (Zone Rep) and `member@demo.app` (member), password `BuildGood2026!`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Web: React + Vite, wouter, TanStack Query, Leaflet
- API: Express 5, cookie sessions (scrypt password hashes)
- DB: PostgreSQL + Drizzle ORM
- API codegen: Orval (from OpenAPI spec)

## Where things live

- `docs/spec/` — the original product, design and implementation spec (source of truth for product rules)
- `lib/domain/src/rules.ts` — pure business rules shared by server and web, with tests alongside
- `lib/api-spec/openapi.yaml` — API contract
- `lib/db/src/schema/` — database tables
- `artifacts/api-server/src/routes/` — API routes; `src/lib/seed.ts` seeds demo data at startup
- `artifacts/mahalla/src/` — web app; theme tokens in `src/index.css`

## Architecture decisions

- Replit Postgres + local email/password sessions replace the spec's Supabase. Table shapes, UNIQUE and CHECK constraints and the generated plan status are kept.
- The spec's SQL triggers and RPCs are enforced in server transactions with row locks instead, because publishing does not carry functions or triggers to the production database.
- Demo data is seeded idempotently at server start so the published database gets it too. Demo-pinned notices roll their prayer time forward daily.
- RSVP identity is a server-set httpOnly cookie; the client never sends an attendee key.
- Session cookies are SameSite=None (preview iframe), so all writes pass a same-origin check.

## Product

- Janazah Radar (`/`, `/janazah/:id`): funeral notices, anonymous RSVP toward the 40/100 quorum, community confirm, mosque verify, WhatsApp share, Fatihah prayer guide.
- Care & Fitr (`/care`): anonymous-code care plans with claimable monthly slots, Zakat-ul-Fitr calculator, LaunchGood campaigns.
- Ledger (`/ledger`): per-zone goal vs commitments vs deliveries, delivery log, masjid registration.

## User preferences

- Zero GenAI/LLM calls anywhere in the product.
- Zero recipient PII: families appear only as anonymous codes. Donor identity is never public.
- No login wall for browsing or RSVP.
- Visual rules in `docs/spec/design.md` are strict (fonts, colors, no nested cards, no gradients, 44px taps).
- Never edit or regenerate the Fatihah fallback text; it is a verified fixture.

## Gotchas

- Not built yet: poster and proof photo uploads, the social preview image route, ThriveDesk chat widget.
- vitest 3.x fails to install here (blocked dependency); the domain package uses vitest 4.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
