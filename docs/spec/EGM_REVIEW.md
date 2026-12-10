# EGM Goldfish Verification Log — Mahalla (Rounds 1 & 2 Complete)

> **Method:** Google Elephant-Goldfish Model (`google/elephant-goldfish-model`)
> **Audited:** Round 1 (Dec 9, v1) + Round 2 (Dec 10, v2 Breadwinner Care & Zone Funds) — both run via stateless zero-memory Goldfish reviewers.

## Round 2 (v2) P0 Findings & Exact Fixes Applied

| # | Goldfish P0 Finding | Exact Fix Enforced in v2 Final Spec |
| :--- | :--- | :--- |
| **P0-1** | `profiles` `Self update` RLS allowed any `'member'` to escalate themselves to `'zone_rep'`. | Locked `Self update` with `WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()))`. |
| **P0-2** | No `profiles` creation path on user signup. | Added `handle_new_user()` `AFTER INSERT ON auth.users` trigger (`SECURITY DEFINER`) auto-provisioning a `'member'` profile. |
| **P0-3** | `mosque_verified` was unreachable because `janazahs` had no `UPDATE` policy/RPC. | Added `verify_janazah_as_mosque(target_id uuid)` `SECURITY DEFINER` RPC checking `profiles.role = 'zone_rep'` and setting `status = 'mosque_verified'` + `verified_by_label`. |
| **P0-4** | `janazah_rsvps` `Public delete` let any visitor wipe all RSVPs across all Janazahs. | Replaced raw table `DELETE` with a `toggle_janazah_rsvp(target_id uuid, caller_key text)` `SECURITY DEFINER` RPC scoped strictly to `(target_id, caller_key)`. |
| **P0-5** | `trg_care_commitment` ran `AFTER INSERT` and clamped `slots_claimed`, letting over-claimed rows corrupt `committed_amount_inr` and failing to validate `slot.plan_id = new.plan_id`. | Added `BEFORE INSERT` trigger `validate_care_commitment()` locking the slot `FOR UPDATE`, verifying `slot.plan_id = new.plan_id`, rejecting over-claims (`slots_claimed + slots_count > slots_total`), and enforcing `amount_inr = unit_amount_inr * slots_count` when `slot_id IS NOT NULL`. |
| **P0-6** | `one_time` / `zakat_ul_fitr` plans clashed with `monthly_goal_inr` / `monthly_committed_inr`. | Renamed columns to `goal_amount_inr` and `committed_amount_inr` (`CHECK (goal_amount_inr > 0)`) so `status` math is valid for both monthly and one-time plans. |
| **P0-7** | `care_plans.linked_janazah_id` lacked `UNIQUE`, breaking 1:1 Janazah-to-Care-Plan joins. | Added `UNIQUE` constraint on `care_plans.linked_janazah_id`. |
| **P0-8** | Public `SELECT` on `care_commitments` exposed `donor_id` joinable to `profiles` (donor de-anonymization). | Restricted `care_commitments` `SELECT` to `auth.uid() = donor_id` (and `zone_rep`), and exposed public city/amount stats via a safe view `public_care_commitment_feed` excluding `donor_id`. |
| **P0-9** | Demo Judge self-confirm deadlock & missing `'member'` test account. | Seeded Janazahs are owned by a separate seed UUID (not `judge@demo.app`), and added a 2nd 1-click demo login (`member@demo.app` / `BuildGood2026!`) to prove RBAC. |
| **P0-10** | Seeded `NOW() + INTERVAL` prayer times would still expire between Dec 13 freeze and Dec 14–18 judging. | Added `is_demo_pinned boolean default false` on `janazahs` so pinned demo Janazahs stay visible in the active feed with a clean `"Demo Notice"` badge even days after code freeze, while real user posts follow strict `> 2h` expiry. |
| **P0-11** | ThriveDesk fallback modal had no persistence table. | Added `masjid_registrations` table (`Public insert`, `ZoneRep read`) so the fallback modal genuinely persists to Postgres. |
| **P0-12** | Unverified Quranic Arabic text risk in static fallback under Zero-GenAI rule. | Bundled exact Uthmani Arabic + Sahih International English text for Surah Al-Fatihah (1:1–7) directly in `implementation.md` so no agent generates Quranic text from memory. |
