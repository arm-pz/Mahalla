import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const janazahsTable = pgTable(
  "janazahs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    deceasedName: text("deceased_name").notNull(),
    mosqueName: text("mosque_name").notNull(),
    locality: text("locality").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    salahAnchor: text("salah_anchor").notNull(),
    prayerTime: timestamp("prayer_time", { withTimezone: true }).notNull(),
    posterUrl: text("poster_url"),
    status: text("status").notNull().default("reported"),
    verifiedByLabel: text("verified_by_label"),
    attendingCount: integer("attending_count").notNull().default(0),
    confirmationsCount: integer("confirmations_count").notNull().default(0),
    isDemoPinned: boolean("is_demo_pinned").notNull().default(false),
    createdBy: uuid("created_by").references(() => usersTable.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("janazahs_deceased_name_check", sql`char_length(${t.deceasedName}) between 2 and 120`),
    check(
      "janazahs_salah_anchor_check",
      sql`${t.salahAnchor} in ('after_fajr','after_dhuhr','after_asr','after_maghrib','after_isha','fixed_time')`,
    ),
    check("janazahs_status_check", sql`${t.status} in ('reported','confirmed','mosque_verified')`),
    check("janazahs_attending_count_check", sql`${t.attendingCount} >= 0`),
    check("janazahs_confirmations_count_check", sql`${t.confirmationsCount} >= 0`),
  ],
);

export const janazahRsvpsTable = pgTable(
  "janazah_rsvps",
  {
    janazahId: uuid("janazah_id")
      .notNull()
      .references(() => janazahsTable.id, { onDelete: "cascade" }),
    attendeeKey: text("attendee_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.janazahId, t.attendeeKey] }),
    check("janazah_rsvps_attendee_key_check", sql`char_length(${t.attendeeKey}) between 8 and 128`),
  ],
);

export const janazahConfirmationsTable = pgTable(
  "janazah_confirmations",
  {
    janazahId: uuid("janazah_id")
      .notNull()
      .references(() => janazahsTable.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.janazahId, t.userId] })],
);

export type JanazahRow = typeof janazahsTable.$inferSelect;
