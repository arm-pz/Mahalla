import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, pgView, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";
import { janazahsTable } from "./janazahs";

// ZERO recipient PII: only an anonymous code, a non-identifying household
// summary and the vouching zone / trust label are ever stored.
export const carePlansTable = pgTable(
  "care_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    anonymousCode: text("anonymous_code").notNull().unique(),
    kind: text("kind").notNull(),
    zoneName: text("zone_name").notNull(),
    trustOrMasjidLabel: text("trust_or_masjid_label").notNull(),
    householdSummary: text("household_summary").notNull(),
    // 1:1 with a Janazah
    linkedJanazahId: uuid("linked_janazah_id")
      .unique()
      .references(() => janazahsTable.id, { onDelete: "set null" }),
    goalAmountInr: integer("goal_amount_inr").notNull(),
    committedAmountInr: integer("committed_amount_inr").notNull().default(0),
    status: text("status")
      .notNull()
      .generatedAlwaysAs(
        sql`case when committed_amount_inr >= goal_amount_inr then 'fully_covered' when committed_amount_inr > 0 then 'partially_covered' else 'open' end`,
      ),
    createdBy: uuid("created_by").references(() => usersTable.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("care_plans_kind_check", sql`${t.kind} in ('sole_breadwinner','collective_zone_fund','zakat_ul_fitr')`),
    check("care_plans_goal_check", sql`${t.goalAmountInr} > 0`),
    check("care_plans_committed_check", sql`${t.committedAmountInr} >= 0`),
  ],
);

export const careSlotsTable = pgTable(
  "care_slots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    planId: uuid("plan_id")
      .notNull()
      .references(() => carePlansTable.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    title: text("title").notNull(),
    unitAmountInr: integer("unit_amount_inr").notNull(),
    slotsTotal: integer("slots_total").notNull(),
    slotsClaimed: integer("slots_claimed").notNull().default(0),
    cadence: text("cadence").notNull().default("monthly"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("care_slots_plan_idx").on(t.planId),
    check(
      "care_slots_category_check",
      sql`${t.category} in ('grocery_kit','school_fees','rent_utilities','micro_pool','fitr_ration')`,
    ),
    check("care_slots_unit_amount_check", sql`${t.unitAmountInr} >= 100`),
    check("care_slots_total_check", sql`${t.slotsTotal} > 0`),
    check("care_slots_claimed_check", sql`${t.slotsClaimed} >= 0`),
    // Hard stop against over-claims even if application checks are bypassed.
    check("care_slots_not_overclaimed_check", sql`${t.slotsClaimed} <= ${t.slotsTotal}`),
    check("care_slots_cadence_check", sql`${t.cadence} in ('monthly','one_time')`),
  ],
);

export const careCommitmentsTable = pgTable(
  "care_commitments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    planId: uuid("plan_id")
      .notNull()
      .references(() => carePlansTable.id, { onDelete: "cascade" }),
    slotId: uuid("slot_id").references(() => careSlotsTable.id, { onDelete: "set null" }),
    donorId: uuid("donor_id")
      .notNull()
      .references(() => usersTable.id),
    donorCity: text("donor_city"),
    amountInr: integer("amount_inr").notNull(),
    monthsCommitted: integer("months_committed").notNull().default(1),
    slotsCount: integer("slots_count").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("care_commitments_plan_idx").on(t.planId),
    index("care_commitments_donor_idx").on(t.donorId),
    check("care_commitments_amount_check", sql`${t.amountInr} >= 100`),
    check("care_commitments_months_check", sql`${t.monthsCommitted} between 1 and 12`),
    check("care_commitments_slots_count_check", sql`${t.slotsCount} >= 1`),
  ],
);

// Donor-private public feed. NEVER exposes donor_id.
export const publicCareCommitmentFeed = pgView("public_care_commitment_feed").as((qb) =>
  qb
    .select({
      id: careCommitmentsTable.id,
      planId: careCommitmentsTable.planId,
      slotId: careCommitmentsTable.slotId,
      donorCity: sql<string>`coalesce(${careCommitmentsTable.donorCity}, 'Community Donor')`.as("donor_city"),
      amountInr: careCommitmentsTable.amountInr,
      monthsCommitted: careCommitmentsTable.monthsCommitted,
      slotsCount: careCommitmentsTable.slotsCount,
      createdAt: careCommitmentsTable.createdAt,
    })
    .from(careCommitmentsTable),
);

export type CarePlanRow = typeof carePlansTable.$inferSelect;
export type CareSlotRow = typeof careSlotsTable.$inferSelect;
