# AGENTS.md — Universal Coding-Agent Instructions (Mahalla · EGM-Verified Final)

> **Compatible with:** Google Antigravity, Kiro, Claude Code (`CLAUDE.md`), Replit Pro, Cursor, Codex, ChatGPT Pro, and Lovable.
> **Event:** BuildGood Ramadan Global Buildathon 2026 — **Social Good Track**
> **Deadline:** Sunday, Dec 13, 2026 at 11:59 PM EST *(Monday, Dec 14 at 10:29 AM IST)*

## 1. Mandatory Reading Order Before Writing Any Code
1. `plan.md` — Unified pitch (*Janazah Alert -> Sole-Breadwinner Monthly Care & Zone-Verified Collective Funds -> Sadaqah Jariyah & Fitr*), ADRs, and cut-lines.
2. `design.md` — Strict TypeScript domain model (Matt Pocock `/domain-modeling`) + Impeccable OKLCH design system & anti-slop rules.
3. `implementation.md` — Complete EGM-verified SQL schema (triggers, anti-escalation RLS, donor privacy view, Storage, `masjid_registrations`), partner API proxies, and 3.5-day TDD slices.
4. `EGM_REVIEW.md` — Complete log of both stateless EGM Goldfish audits and every P0/P1/P2 fix enforced in this spec.

## 2. Non-Negotiable Rules
- **ZERO GenAI / ZERO LLM calls anywhere.** 100% deterministic logic, pure math, structured forms, and partner REST APIs.
- **Fresh repository only.** Satisfies BuildGood originality verification; graduates to Saff's standalone domain post-competition.
- **No login wall to browse or RSVP.** Public users immediately see live Janazahs, active Family Care Plans, Collective Zone Funds, and the Transparency Ledger. Require auth only for posting, confirming, committing, or logging deliveries.
- **Two 1-Click Demo Logins on `/login`:**
  - `judge@demo.app` / `BuildGood2026!` (`role = 'zone_rep'`) — tests Zone Rep actions + confirming community Janazahs (seeded Janazahs are owned by a separate seed user so `judge@demo.app` never hits the self-confirmation block!).
  - `member@demo.app` / `BuildGood2026!` (`role = 'member'`) — proves RBAC blocks non-Zone-Reps from creating Care Plans or Delivery Logs.
- **Zero Recipient PII & Zero Donor PII Leak:** Never store/display widow, orphan, or needy family names, phones, addresses, or photos. Never expose `care_commitments.donor_id` publicly (read public aggregates only through `public_care_commitment_feed`).
- **Impeccable Anti-Slop Floor:** Use `Newsreader` + `Instrument Sans` + `IBM Plex Mono` (`tabular-nums`). NO `Inter`, NO nested cards, NO purple/blue gradients, NO decorative icon tiles above headings, minimum `44px x 44px` tap targets.

## 3. Tool-Specific Routing
- **Antigravity / Claude Code / Kiro / Replit Pro:** Build the Next.js App Router architecture in `implementation.md`. Dynamic-import Leaflet (`ssr: false`) with default marker icon patch. On Replit Pro, built-in PostgreSQL + session auth may replace external Supabase if all tables, triggers, `UNIQUE`, and `CHECK` constraints are preserved identically.
- **Kiro:** Map `plan.md`, `design.md`, and `implementation.md` into `.kiro/specs/mahalla/` (`requirements.md`, `design.md`, `tasks.md`) and run Slice 1 -> Slice 4 sequentially.
- **Lovable (Vite + React SPA):** Do NOT use Next.js App Router. Use Vite + React + Tailwind + Supabase + `react-router-dom` (`/janazah/:id`), deploy `/api/campaigns` and `/api/quran/fatihah` as **Supabase Edge Functions**, and use `wa.me/?text=...` for WhatsApp sharing.
