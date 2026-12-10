# Domain & UI/UX Design Specification — Mahalla (EGM-Verified Final)

> **Methodology:** Matt Pocock Skills (`/domain-modeling`, `/grill-me`, `/to-spec`) + **Impeccable** (`pbakaus/impeccable` — OKLCH tokens, surface-mode discipline, anti-slop guardrails, `/audit` & `/polish`)

## 1. Ubiquitous Domain Language & TypeScript Model (`/domain-modeling`)

```ts
// src/domain/types.ts

export type UserRole = 'member' | 'zone_rep';

export type SalahAnchor =
  | 'after_fajr'
  | 'after_dhuhr'
  | 'after_asr'
  | 'after_maghrib'
  | 'after_isha'
  | 'fixed_time';

export type JanazahVerificationState =
  | { status: 'reported'; confirmationsCount: 0 | 1 }
  | { status: 'confirmed'; confirmationsCount: number } // >= 2 non-creator confirmations
  | { status: 'mosque_verified'; verifiedByLabel: string };

export interface JanazahCard {
  id: string;
  deceasedName: string;
  mosqueName: string;
  locality: string;
  coordinates: { lat: number; lng: number };
  salahAnchor: SalahAnchor;
  prayerTimeIso: string;
  posterUrl?: string;
  verification: JanazahVerificationState;
  attendingCount: number; // Tracks toward 40 -> 100 Sunnah quorum
  linkedCarePlanId?: string;
  isDemoPinned: boolean;  // Prevents demo cards from expiring during post-Dec 13 judging
  createdBy?: string;     // Used by UI to disable Confirm button for notice creator
  createdAtIso: string;
}

export type CarePlanKind = 'sole_breadwinner' | 'collective_zone_fund' | 'zakat_ul_fitr';

export type CareSlotCategory =
  | 'grocery_kit'       // ₹1,000/mo
  | 'school_fees'       // ₹1,500/mo
  | 'rent_utilities'    // ₹500/mo share
  | 'micro_pool'        // ₹100/mo or ₹500/mo standing care
  | 'fitr_ration';      // One-time Ramadan Zakat-ul-Fitr

export type CareCadence = 'monthly' | 'one_time';
export type CarePlanStatus = 'open' | 'partially_covered' | 'fully_covered';

export interface CareSlot {
  id: string;
  planId: string;
  category: CareSlotCategory;
  title: string;                // e.g. "Monthly Grocery Kit"
  unitAmountInr: number;        // >= 100
  slotsTotal: number;           // e.g. 12 months or 20 shares
  slotsClaimed: number;
  cadence: CareCadence;         // Donor chooses monthsCommitted (1|3|6|12) if 'monthly', else 1
}

export interface CarePlan {
  id: string;
  anonymousCode: string;        // e.g. "#CBE-06" or "#ZONE-UKKADAM" — ZERO recipient PII
  kind: CarePlanKind;
  zoneName: string;
  trustOrMasjidLabel: string;
  householdSummary: string;     // Non-identifying: "Sole breadwinner passed · 3 school-age children"
  linkedJanazahId?: string;     // 1:1 UNIQUE FK
  goalAmountInr: number;        // Monthly goal for monthly plans; total goal for zakat_ul_fitr
  committedAmountInr: number;
  status: CarePlanStatus;
  slots: CareSlot[];
}

export interface DistributionLog {
  id: string;
  planId: string;
  anonymousCode: string;        // Joined from care_plans
  zoneName: string;             // Joined from care_plans
  monthLabel: string;           // e.g. "December 2026"
  summary: string;
  amountDisbursedInr: number;
  verifiedByLabel: string;
  proofPhotoUrl?: string;       // Non-identifying kit/receipt photo ONLY
  loggedBy?: string;
  loggedAtIso: string;
}
```

### Pure Domain Invariants (Unit-Tested First via `/tdd`)
1. `deriveCarePlanStatus(committedAmountInr, goalAmountInr)`: `goalAmountInr <= 0` throws; `>= goalAmountInr` -> `'fully_covered'`; `> 0` -> `'partially_covered'`; else `'open'`.
2. `computeSlotRemaining(slotsTotal, slotsClaimed)`: `Math.max(0, slotsTotal - slotsClaimed)`.
3. `calculateCommitmentTotal(unitAmountInr, slotsCount, monthsCommitted, cadence)`:
   - `months = cadence === 'one_time' ? 1 : Math.max(1, Math.min(12, Math.floor(monthsCommitted)))`
   - returns `{ perPeriodInr: unitAmountInr * slotsCount, totalInr: unitAmountInr * slotsCount * months }`.
4. `calculateFitrTotal(familySize, stapleRatePerPerson)`: `Math.max(1, Math.min(20, Math.floor(familySize))) * Math.max(1, Math.floor(stapleRatePerPerson))` (presets: Rice `₹120/person` ~2.5 kg, Wheat `₹90/person`, Custom; disclaimer to verify with local masjid/scholar).
5. `deriveJanazahStatus(confirmationsCount, verifiedByLabel?)`, `computeQuorumProgress(attendingCount)` (`40` -> `100`), and `classifyJanazahWindow(prayerTimeIso, nowIso, isDemoPinned)` (`isDemoPinned === true` always returns `'active'`; otherwise `>= -120m` `'active'`, `-1560m..-120m` `'past_24h'`, `< -1560m` `'archived'`).

## 2. Impeccable Point of View & Surface Modes

**Point of View:** *A quiet, dignified modern masjid noticeboard paired with a transparent civic ledger.* Readable outdoors in bright sunlight, zero AI slop.

| Surface | Impeccable Mode | Behavioral Rule |
| :--- | :--- | :--- |
| **Tab 1: Janazah Radar (`/`)** | **Act (Urgent Dispatch)** | Zero hero banner. Active funerals appear immediately above the fold sorted by soonest `prayer_time`. |
| **Public Card (`/janazah/[id]`)** | **Read & Share** | Zero login wall. Directions, attendance bar, collapsible **Surah Al-Fatihah 4-Takbir Guide**, and the linked **Sole-Breadwinner Care Plan** strip. |
| **Tab 2: Care Plans & Fitr (`/care`)** | **Decide & Commit** | Calm `tabular-nums` slot picker (`₹100/mo`, `₹500/mo`, `₹1,000/mo Grocery Kit`, `₹1,500/mo School Fees`), Zakat-ul-Fitr calculator, and LaunchGood Zakat-verified campaigns. |
| **Tab 3: Transparency Ledger (`/ledger`)** | **Audit & Trust** | Chronological proof-of-distribution log by zone & anonymous code + `"Register Your Masjid / Zone Trust"` intake. |

## 3. Anti-Slop Guardrails (Impeccable Quality Floor)
- **NO `Inter` font** — `Newsreader` (display/deceased names) + `Instrument Sans` (UI/body) + `IBM Plex Mono` (`tabular-nums` timers, `#CBE-06` codes, INR).
- **NO nested cards (card-in-card)** — strictly 1-level surface (`canvas -> card -> 1px hairline divider`).
- **NO purple/blue gradients, glassmorphism, or decorative icon tiles above headings.**
- **NO gray text on colored fills** — tinted status pills use deep same-hue ink (`>= 7:1` contrast).
- **Concentric radii:** `16px` card (`rounded-2xl`) + `16px` padding -> `8px` inner controls (`rounded-lg`). Minimum `44px x 44px` tap targets.

## 4. OKLCH Color Tokens

| Role | CSS Token | OKLCH | Hex Fallback | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Canvas** | `--bg-canvas` | `oklch(0.982 0.006 95)` | `#FAF9F5` | Warm alabaster ground |
| **Surface** | `--bg-surface` | `oklch(1 0 0)` | `#FFFFFF` | Single-level cards |
| **Hairline** | `--border-subtle` | `oklch(0.905 0.008 95)` | `#E6E3DC` | Card edges & dividers |
| **Primary Ink** | `--ink-primary` | `oklch(0.205 0.015 155)` | `#141C18` | Headings, deceased names |
| **Muted Ink** | `--ink-muted` | `oklch(0.465 0.014 155)` | `#56615B` | Timestamps, zone metadata |
| **Masjid Emerald** | `--brand-primary` | `oklch(0.395 0.088 158)` | `#0F5132` | Primary CTAs, active tab |
| **Verified / Covered** | `--ok-ink` / `--ok-bg` | `oklch(0.38 0.11 150)` / `oklch(0.94 0.04 150)` | `#14532D` / `#DCFCE7` | `mosque_verified`, `confirmed`, `fully_covered` |
| **Pending / Active Need** | `--warn-ink` / `--warn-bg` | `oklch(0.44 0.12 68)` / `oklch(0.95 0.05 82)` | `#78350F` / `#FEF3C7` | `reported`, `partially_covered`, `open` |
| **Brass Accent** | `--accent-brass` | `oklch(0.64 0.10 82)` | `#A88332` | Sole-Breadwinner & Sadaqah Jariyah hairline divider |

## 5. Commitment Flow Clarity (No Payment Gateway Blocker)
- Claiming a slot writes a verified pledge row to `care_commitments` (with optional `donor_city`, e.g. *"Bengaluru"* or *"Dubai"* to showcase borderless reach) and immediately displays a clean confirmation sheet with the Zone Rep's coordination note (*"Commitment logged · Coordinate monthly transfer with Ukkadam Mahalla Care Trust"*), plus a 1-tap **"Or Donate Online Now via LaunchGood →"** link.
