import { and, eq, lt, sql } from "drizzle-orm";
import {
  carePlansTable,
  careSlotsTable,
  db,
  janazahsTable,
  profilesTable,
  usersTable,
} from "@workspace/db";
import { hashPassword } from "./auth";
import { logger } from "./logger";
import { SOLE_BREADWINNER_DEFAULT_SLOTS } from "./carePlans";

// Public demo credentials required by the buildathon brief (shown on /login).
const DEMO_PASSWORD = "BuildGood2026!";
const JUDGE_EMAIL = "judge@demo.app";
const MEMBER_EMAIL = "member@demo.app";
const ZONE = "Ukkadam";
const TRUST_LABEL = "Ukkadam Zone Rep · Mahalla Care Trust";

async function ensureUser(
  email: string,
  role: "member" | "zone_rep",
  displayLabel: string,
  zoneName: string | null,
): Promise<string> {
  const [existing] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
  if (existing) return existing.id;
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  return db.transaction(async (tx) => {
    const [created] = await tx.insert(usersTable).values({ email, passwordHash }).returning({ id: usersTable.id });
    if (!created) throw new Error(`Could not seed ${email}`);
    await tx.insert(profilesTable).values({ id: created.id, role, displayLabel, zoneName });
    return created.id;
  });
}

function hoursFromNow(hours: number): Date {
  const d = new Date(Date.now() + hours * 60 * 60 * 1000);
  d.setMinutes(Math.round(d.getMinutes() / 15) * 15, 0, 0);
  return d;
}

/** Idempotent demo seed. Runs at startup so a freshly published database has it too. */
export async function seedDemoData(): Promise<void> {
  const judgeId = await ensureUser(JUDGE_EMAIL, "zone_rep", TRUST_LABEL, ZONE);
  const memberId = await ensureUser(MEMBER_EMAIL, "member", "Coimbatore Neighbor", null);

  const [pinned] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(janazahsTable)
    .where(eq(janazahsTable.isDemoPinned, true));
  if ((pinned?.n ?? 0) > 0) return;

  await db.transaction(async (tx) => {
    // Fictional demo notices, owned by the member so the judge can confirm and verify.
    const [first] = await tx
      .insert(janazahsTable)
      .values({
        deceasedName: "Abdul Kareem (demo)",
        mosqueName: "Ukkadam Jamia Masjid",
        locality: "Ukkadam, Coimbatore",
        lat: 10.9905,
        lng: 76.9612,
        salahAnchor: "after_asr",
        prayerTime: hoursFromNow(3),
        isDemoPinned: true,
        createdBy: memberId,
      })
      .returning({ id: janazahsTable.id });
    await tx.insert(janazahsTable).values({
      deceasedName: "Fathima Beevi (demo)",
      mosqueName: "Karumbukadai Masjid",
      locality: "Karumbukadai, Coimbatore",
      lat: 10.9789,
      lng: 76.9689,
      salahAnchor: "after_maghrib",
      prayerTime: hoursFromNow(6),
      isDemoPinned: true,
      createdBy: memberId,
    });
    if (!first) throw new Error("Could not seed demo Janazah");

    const [cbe06] = await tx
      .insert(carePlansTable)
      .values({
        anonymousCode: "#CBE-06",
        kind: "sole_breadwinner",
        zoneName: ZONE,
        trustOrMasjidLabel: TRUST_LABEL,
        householdSummary: "Widow and three school-age children. The sole earner has passed away.",
        linkedJanazahId: first.id,
        goalAmountInr: 7000,
        createdBy: judgeId,
      })
      .returning({ id: carePlansTable.id });
    const [zone] = await tx
      .insert(carePlansTable)
      .values({
        anonymousCode: "#ZONE-UKKADAM",
        kind: "collective_zone_fund",
        zoneName: ZONE,
        trustOrMasjidLabel: TRUST_LABEL,
        householdSummary: "Standing monthly pool for widows, orphans and elderly households across the Ukkadam zone.",
        goalAmountInr: 15000,
        createdBy: judgeId,
      })
      .returning({ id: carePlansTable.id });
    const [fitr] = await tx
      .insert(carePlansTable)
      .values({
        anonymousCode: "#CBE-08",
        kind: "zakat_ul_fitr",
        zoneName: ZONE,
        trustOrMasjidLabel: TRUST_LABEL,
        householdSummary: "Family of five. One-time Ramadan ration kit before Eid.",
        goalAmountInr: 1500,
        createdBy: judgeId,
      })
      .returning({ id: carePlansTable.id });
    if (!cbe06 || !zone || !fitr) throw new Error("Could not seed demo care plans");

    await tx.insert(careSlotsTable).values([
      ...SOLE_BREADWINNER_DEFAULT_SLOTS.map((s) => ({ ...s, planId: cbe06.id })),
      { planId: zone.id, category: "micro_pool", title: "₹100 Monthly Share", unitAmountInr: 100, slotsTotal: 50, cadence: "monthly" },
      { planId: zone.id, category: "micro_pool", title: "₹500 Monthly Share", unitAmountInr: 500, slotsTotal: 20, cadence: "monthly" },
      { planId: fitr.id, category: "fitr_ration", title: "Fitr Ration Kit", unitAmountInr: 1500, slotsTotal: 1, cadence: "one_time" },
    ]);
  });
  logger.info("Seeded demo data");
}

/**
 * Demo-pinned notices never expire, so their prayer time is rolled forward a
 * day at a time once it has passed. Keeps demo cards showing an upcoming time.
 */
export async function rollDemoPrayerTimes(): Promise<void> {
  await db
    .update(janazahsTable)
    .set({
      prayerTime: sql`${janazahsTable.prayerTime} + (ceil(extract(epoch from (now() - ${janazahsTable.prayerTime})) / 86400.0) * interval '1 day')`,
    })
    .where(and(eq(janazahsTable.isDemoPinned, true), lt(janazahsTable.prayerTime, new Date())));
}
