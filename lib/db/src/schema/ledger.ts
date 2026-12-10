import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";
import { carePlansTable } from "./care";

export const distributionLogsTable = pgTable(
  "distribution_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    planId: uuid("plan_id")
      .notNull()
      .references(() => carePlansTable.id, { onDelete: "cascade" }),
    monthLabel: text("month_label").notNull(),
    summary: text("summary").notNull(),
    amountDisbursedInr: integer("amount_disbursed_inr").notNull(),
    verifiedByLabel: text("verified_by_label").notNull(),
    // Non-identifying kit / receipt photo only
    proofPhotoUrl: text("proof_photo_url"),
    loggedBy: uuid("logged_by").references(() => usersTable.id),
    loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("distribution_logs_plan_idx").on(t.planId),
    check("distribution_logs_amount_check", sql`${t.amountDisbursedInr} > 0`),
  ],
);

export const masjidRegistrationsTable = pgTable("masjid_registrations", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgName: text("org_name").notNull(),
  zoneName: text("zone_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactInfo: text("contact_info").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
