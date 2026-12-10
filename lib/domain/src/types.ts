// Ubiquitous domain language for Mahalla. Mirrors docs/spec/design.md.

export type UserRole = "member" | "zone_rep";

export type SalahAnchor =
  | "after_fajr"
  | "after_dhuhr"
  | "after_asr"
  | "after_maghrib"
  | "after_isha"
  | "fixed_time";

export type JanazahStatus = "reported" | "confirmed" | "mosque_verified";

export type JanazahVerificationState =
  | { status: "reported"; confirmationsCount: 0 | 1 }
  | { status: "confirmed"; confirmationsCount: number } // >= 2 non-creator confirmations
  | { status: "mosque_verified"; verifiedByLabel: string };

export type JanazahWindow = "active" | "past_24h" | "archived";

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
  isDemoPinned: boolean; // Prevents demo cards from expiring during judging
  createdBy?: string; // Used by UI to disable Confirm for the notice creator
  createdAtIso: string;
}

export type CarePlanKind =
  | "sole_breadwinner"
  | "collective_zone_fund"
  | "zakat_ul_fitr";

export type CareSlotCategory =
  | "grocery_kit" // ₹1,000/mo
  | "school_fees" // ₹1,500/mo
  | "rent_utilities" // ₹500/mo share
  | "micro_pool" // ₹100/mo or ₹500/mo standing care
  | "fitr_ration"; // One-time Ramadan Zakat-ul-Fitr

export type CareCadence = "monthly" | "one_time";
export type CarePlanStatus = "open" | "partially_covered" | "fully_covered";

export interface CareSlot {
  id: string;
  planId: string;
  category: CareSlotCategory;
  title: string;
  unitAmountInr: number; // >= 100
  slotsTotal: number;
  slotsClaimed: number;
  cadence: CareCadence;
}

export interface CarePlan {
  id: string;
  anonymousCode: string; // e.g. "#CBE-06" — ZERO recipient PII
  kind: CarePlanKind;
  zoneName: string;
  trustOrMasjidLabel: string;
  householdSummary: string; // Non-identifying
  linkedJanazahId?: string; // 1:1 UNIQUE FK
  goalAmountInr: number; // Monthly goal for monthly plans; total for zakat_ul_fitr
  committedAmountInr: number;
  status: CarePlanStatus;
  slots: CareSlot[];
}

export interface DistributionLog {
  id: string;
  planId: string;
  anonymousCode: string;
  zoneName: string;
  monthLabel: string;
  summary: string;
  amountDisbursedInr: number;
  verifiedByLabel: string;
  proofPhotoUrl?: string; // Non-identifying kit/receipt photo ONLY
  loggedBy?: string;
  loggedAtIso: string;
}

export interface CommitmentTotal {
  perPeriodInr: number;
  totalInr: number;
}

export interface QuorumProgress {
  attendingCount: number;
  /** The milestone currently being worked toward: 40 first, then 100. */
  target: 40 | 100;
  /** 0..1 toward the current target. */
  ratio: number;
  remaining: number;
  reached40: boolean;
  reached100: boolean;
}
