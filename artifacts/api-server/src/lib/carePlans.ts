import { inArray, sql } from "drizzle-orm";
import { carePlansTable, careSlotsTable, db, type CarePlanRow, type CareSlotRow } from "@workspace/db";
import { computeSlotRemaining } from "@workspace/domain";

type Executor = Pick<typeof db, "select">;

export function presentSlot(s: CareSlotRow) {
  return {
    id: s.id,
    planId: s.planId,
    category: s.category,
    title: s.title,
    unitAmountInr: s.unitAmountInr,
    slotsTotal: s.slotsTotal,
    slotsClaimed: s.slotsClaimed,
    slotsRemaining: computeSlotRemaining(s.slotsTotal, s.slotsClaimed),
    cadence: s.cadence,
  };
}

export async function presentCarePlans(plans: CarePlanRow[]) {
  if (plans.length === 0) return [];
  const slots = await db
    .select()
    .from(careSlotsTable)
    .where(
      inArray(
        careSlotsTable.planId,
        plans.map((p) => p.id),
      ),
    )
    .orderBy(careSlotsTable.createdAt, careSlotsTable.unitAmountInr);
  return plans.map((p) => ({
    id: p.id,
    anonymousCode: p.anonymousCode,
    kind: p.kind,
    zoneName: p.zoneName,
    trustOrMasjidLabel: p.trustOrMasjidLabel,
    householdSummary: p.householdSummary,
    linkedJanazahId: p.linkedJanazahId,
    goalAmountInr: p.goalAmountInr,
    committedAmountInr: p.committedAmountInr,
    status: p.status,
    slots: slots.filter((s) => s.planId === p.id).map(presentSlot),
    createdAtIso: p.createdAt.toISOString(),
  }));
}

const KIND_PREFIX: Record<string, string> = {
  sole_breadwinner: "CARE",
  collective_zone_fund: "ZONE",
  zakat_ul_fitr: "FITR",
};

/**
 * Next anonymous code, e.g. "#CARE-012". Never derived from any family detail.
 * Call inside the transaction that inserts the plan; the UNIQUE constraint on
 * anonymous_code is the final guard against a race.
 */
export async function nextAnonymousCode(tx: Executor, kind: string): Promise<string> {
  const prefix = KIND_PREFIX[kind] ?? "CARE";
  const [row] = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(carePlansTable);
  const base = (row?.n ?? 0) + 1;
  const suffix = Math.floor(Math.random() * 90 + 10);
  return `#${prefix}-${String(base).padStart(2, "0")}${suffix}`;
}

/** Standard monthly slots attached when a Zone Rep links a care plan to a Janazah. */
export const SOLE_BREADWINNER_DEFAULT_GOAL_INR = 7000;
export const SOLE_BREADWINNER_DEFAULT_SLOTS = [
  { category: "grocery_kit", title: "Monthly Grocery Kit", unitAmountInr: 1000, slotsTotal: 3, cadence: "monthly" },
  { category: "school_fees", title: "School Fees", unitAmountInr: 1500, slotsTotal: 2, cadence: "monthly" },
  { category: "rent_utilities", title: "Rent Share", unitAmountInr: 500, slotsTotal: 2, cadence: "monthly" },
] as const;
