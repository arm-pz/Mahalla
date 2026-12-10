import type {
  CareCadence,
  CarePlanStatus,
  CommitmentTotal,
  JanazahVerificationState,
  JanazahWindow,
  QuorumProgress,
} from "./types";

export const QUORUM_FIRST = 40;
export const QUORUM_FULL = 100;
export const CONFIRMATIONS_REQUIRED = 2;
export const ACTIVE_WINDOW_MINUTES = 120;
export const PAST_WINDOW_MINUTES = 1560; // 2h + 24h

export const FITR_PRESETS = [
  { id: "rice", label: "Rice", ratePerPersonInr: 120, note: "about 2.5 kg" },
  { id: "wheat", label: "Wheat", ratePerPersonInr: 90, note: "about 2.5 kg" },
] as const;

export function deriveCarePlanStatus(
  committedAmountInr: number,
  goalAmountInr: number,
): CarePlanStatus {
  if (!(goalAmountInr > 0)) {
    throw new Error("goalAmountInr must be greater than 0");
  }
  if (committedAmountInr >= goalAmountInr) return "fully_covered";
  if (committedAmountInr > 0) return "partially_covered";
  return "open";
}

export function computeSlotRemaining(
  slotsTotal: number,
  slotsClaimed: number,
): number {
  return Math.max(0, slotsTotal - slotsClaimed);
}

export function calculateCommitmentTotal(
  unitAmountInr: number,
  slotsCount: number,
  monthsCommitted: number,
  cadence: CareCadence,
): CommitmentTotal {
  const months =
    cadence === "one_time"
      ? 1
      : Math.max(1, Math.min(12, Math.floor(monthsCommitted)));
  const perPeriodInr = unitAmountInr * slotsCount;
  return { perPeriodInr, totalInr: perPeriodInr * months };
}

export function calculateFitrTotal(
  familySize: number,
  stapleRatePerPerson: number,
): number {
  const people = Math.max(1, Math.min(20, Math.floor(familySize)));
  const rate = Math.max(1, Math.floor(stapleRatePerPerson));
  return people * rate;
}

export function deriveJanazahStatus(
  confirmationsCount: number,
  verifiedByLabel?: string | null,
): JanazahVerificationState {
  if (verifiedByLabel && verifiedByLabel.trim().length > 0) {
    return { status: "mosque_verified", verifiedByLabel };
  }
  const count = Math.max(0, Math.floor(confirmationsCount));
  if (count >= CONFIRMATIONS_REQUIRED) {
    return { status: "confirmed", confirmationsCount: count };
  }
  return { status: "reported", confirmationsCount: count === 1 ? 1 : 0 };
}

export function computeQuorumProgress(attendingCount: number): QuorumProgress {
  const count = Math.max(0, Math.floor(attendingCount));
  const reached40 = count >= QUORUM_FIRST;
  const reached100 = count >= QUORUM_FULL;
  const target = reached40 ? QUORUM_FULL : QUORUM_FIRST;
  return {
    attendingCount: count,
    target,
    ratio: Math.min(1, count / target),
    remaining: Math.max(0, target - count),
    reached40,
    reached100,
  };
}

export function classifyJanazahWindow(
  prayerTimeIso: string,
  nowIso: string,
  isDemoPinned: boolean,
): JanazahWindow {
  if (isDemoPinned === true) return "active";
  const prayer = Date.parse(prayerTimeIso);
  const now = Date.parse(nowIso);
  if (Number.isNaN(prayer) || Number.isNaN(now)) {
    throw new Error("Invalid ISO timestamp");
  }
  const minutesUntilPrayer = (prayer - now) / 60000;
  if (minutesUntilPrayer >= -ACTIVE_WINDOW_MINUTES) return "active";
  if (minutesUntilPrayer >= -PAST_WINDOW_MINUTES) return "past_24h";
  return "archived";
}
