# Master Handoff Prompts — Mahalla (EGM-Verified Final)

Unzip `mahalla-egm-verified.zip` into your fresh project root, then paste the matching prompt into your coding agent.

---

## Prompt A — Google Antigravity, Claude Code, Kiro, Replit Pro, or ChatGPT Pro

```text
You are building **Mahalla**, a borderless, zero-install civic PWA for the BuildGood Ramadan Global Buildathon (Social Good track, deadline Sunday Dec 13, 2026 at 11:59 PM EST).

Pitch: Turn a neighborhood Janazah alert into a dignified, zone-verified 12-month community safety net for sole-breadwinner families—letting anyone from anywhere claim ₹100–₹1,500 monthly slots (Grocery Kit, School Fees, Rent Share, Collective Zone Pool) coordinated & transparently documented by existing local mahalla & trust zone reps, with instant LaunchGood Sadaqah Jariyah and Zakat-ul-Fitr built in.

Before writing any code, read all five files in the repo root in order:
1. AGENTS.md
2. plan.md
3. design.md
4. implementation.md
5. EGM_REVIEW.md

Non-Negotiable Rules:
- ZERO GenAI / ZERO LLM calls anywhere in the app.
- TDD first: create src/domain/types.ts and src/domain/rules.test.ts (Vitest) before any UI. All pure invariants (deriveCarePlanStatus, computeSlotRemaining, calculateCommitmentTotal, calculateFitrTotal, deriveJanazahStatus, computeQuorumProgress, classifyJanazahWindow) must pass npm test.
- Apply supabase/schema.sql verbatim (or equivalent Postgres migrations on Replit Pro), including:
  * handle_new_user() trigger + anti-escalation profiles RLS
  * toggle_janazah_rsvp(target_id, caller_key) & verify_janazah_as_mosque(target_id) SECURITY DEFINER RPCs
  * trg_janazah_confirm (blocks creator self-confirm, never downgrades mosque_verified)
  * BEFORE INSERT validate_care_commitment() (locks slot FOR UPDATE, enforces plan match, rejects over-claims & amount tampering) + AFTER INSERT sync_care_commitment()
  * UNIQUE linked_janazah_id on care_plans, public_care_commitment_feed view (never exposing donor_id), masjid_registrations table, and mahalla-media Storage bucket (posters/ vs proofs/).
- ZERO recipient PII on Care Plans or Distribution Logs (only anonymous codes like #CBE-06 and Zone Rep labels).
- Seed dual 1-click Demo Logins on /login: judge@demo.app / BuildGood2026! (zone_rep) and member@demo.app / BuildGood2026! (member). Seed Janazahs owned by member@demo.app with is_demo_pinned = true so Demo Judge can confirm/verify without self-confirm errors and cards never expire during post-Dec 13 judging.
- Strictly enforce design.md Impeccable tokens (#FAF9F5 canvas, #FFFFFF 1-level cards, #0F5132 emerald, #A88332 brass), Newsreader + Instrument Sans + IBM Plex Mono (tabular-nums), NO Inter, NO nested cards, NO gradients, >= 44px tap targets.
- Dynamic-import Leaflet MapPicker with ssr: false and patch default marker icons.
- Wire /api/campaigns (LaunchGood 14-min cache + labeled fallback), /api/quran/fatihah (Quran Foundation Surah 1 + exact verified Uthmani fallback from implementation.md + required attribution), and ThriveDeskTrigger (falling back to persistent masjid_registrations modal).

Build strictly in vertical slices (Slice 1: Foundation + TDD + Schema/Seed + Dual Demo Login + API proxies -> Slice 2: Tab 1 Janazah Radar + Guide + Care Bridge -> Slice 3: Tab 2 Care Plans, Slots, Fitr Calculator & LaunchGood -> Slice 4: Tab 3 Transparency Ledger + Delivery Log + ThriveDesk). Run npm test and verify zero TypeScript/console errors after every slice.
```

---

## Prompt B — Lovable (Vite + React + Supabase Edge Functions)

```text
Build **Mahalla**, a borderless mobile-first civic PWA for the BuildGood Ramadan Global Buildathon (Social Good track), using **Vite + React + TypeScript + Tailwind CSS + Supabase** (do NOT use Next.js App Router).

Follow plan.md, design.md, implementation.md, and EGM_REVIEW.md with these Lovable adaptations:
1. Run supabase/schema.sql verbatim in Supabase (all SECURITY DEFINER triggers/RPCs, anti-escalation RLS, public_care_commitment_feed view, masjid_registrations, mahalla-media Storage bucket, and seed.sql with is_demo_pinned = true and dual demo accounts judge@demo.app + member@demo.app).
2. Implement LaunchGood (/campaigns) and Quran Foundation (/quran-fatihah using the exact verified Surah Al-Fatihah fallback from implementation.md) as Supabase Edge Functions.
3. Use react-router-dom for /, /janazah/:id, /care, /ledger, and /login.
4. Enforce ZERO GenAI calls, ZERO recipient PII, claimable monthly slots (₹100/mo, ₹500/mo, ₹1,000/mo Grocery Kit, ₹1,500/mo School Fees), and the Impeccable design system (Newsreader + Instrument Sans + IBM Plex Mono, #FAF9F5 canvas, #0F5132 emerald, zero nested cards, no Inter).
```
