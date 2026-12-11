import { randomBytes } from "node:crypto";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import {
  careCommitmentsTable,
  carePlansTable,
  careSlotsTable,
  db,
  distributionLogsTable,
  janazahConfirmationsTable,
  janazahRsvpsTable,
  janazahsTable,
  profilesTable,
  usersTable,
} from "@workspace/db";
import { CONFIRMATIONS_REQUIRED } from "@workspace/domain";
import { hashPassword } from "./auth";
import { logger } from "./logger";
import { SOLE_BREADWINNER_DEFAULT_SLOTS } from "./carePlans";

// Public demo credentials required by the buildathon brief (shown on /login).
const DEMO_PASSWORD = "BuildGood2026!";
const JUDGE_EMAIL = "judge@demo.app";
const MEMBER_EMAIL = "member@demo.app";
const ZONE = "Ukkadam";
const TRUST_LABEL = "Ukkadam Zone Rep · Mahalla Care Trust";
// Not loginable: a random password nobody knows. Owns the seeded community
// commitments and the first confirmation on the Fathima Beevi notice.
const COMMUNITY_EMAIL = "community-seed@demo.app";

const KAREEM = "Abdul Kareem (demo)";
const FATHIMA = "Fathima Beevi (demo)";
const PAST_DEMO = "Haji Mohammed Ismail (demo)";
const KAREEM_VERIFIED_BY = "Ukkadam Jamia Masjid";
const KAREEM_SEEDED_RSVPS = 37; // 3 away from the 40-person milestone
const SEED_RSVP_PREFIX = "seed-demo-rsvp-";
const PAST_DEMO_HOURS_AGO = 6;

async function ensureUser(
  email: string,
  role: "member" | "zone_rep",
  displayLabel: string,
  zoneName: string | null,
  password: string = DEMO_PASSWORD,
): Promise<string> {
  const [existing] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
  if (existing) return existing.id;
  const passwordHash = await hashPassword(password);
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
  const communityId = await ensureUser(
    COMMUNITY_EMAIL,
    "member",
    "Community Donors",
    null,
    randomBytes(24).toString("base64url"),
  );

  await seedBaseRecords(judgeId, memberId);
  // Each step below is idempotent on its own, so a database seeded by an
  // earlier version is upgraded in place on the next start.
  await seedKareemMilestone();
  await seedFathimaConfirmation(communityId);
  await seedPastJanazah(memberId);
  await seedCommitments(communityId);
  await seedDistributionLogs(judgeId);
}

async function seedBaseRecords(judgeId: string, memberId: string): Promise<void> {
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
        deceasedName: KAREEM,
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
      deceasedName: FATHIMA,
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

async function findPinned(name: string) {
  const [row] = await db
    .select({ id: janazahsTable.id, status: janazahsTable.status })
    .from(janazahsTable)
    .where(and(eq(janazahsTable.deceasedName, name), eq(janazahsTable.isDemoPinned, true)));
  return row;
}

/** Abdul Kareem: mosque-verified, with 37 anonymous RSVPs (3 short of 40). */
async function seedKareemMilestone(): Promise<void> {
  const row = await findPinned(KAREEM);
  if (!row) return;
  await db.transaction(async (tx) => {
    await tx
      .insert(janazahRsvpsTable)
      .values(
        Array.from({ length: KAREEM_SEEDED_RSVPS }, (_, i) => ({
          janazahId: row.id,
          attendeeKey: `${SEED_RSVP_PREFIX}${String(i + 1).padStart(3, "0")}`,
        })),
      )
      .onConflictDoNothing();
    // Recount so real visitors' RSVPs stay included.
    await tx
      .update(janazahsTable)
      .set({
        status: "mosque_verified",
        verifiedByLabel: KAREEM_VERIFIED_BY,
        attendingCount: sql`(select count(*)::int from ${janazahRsvpsTable} where ${janazahRsvpsTable.janazahId} = ${row.id})`,
      })
      .where(eq(janazahsTable.id, row.id));
  });
}

/** Fathima Beevi: one existing confirmation, so the judge's Confirm makes it 2/2. */
async function seedFathimaConfirmation(communityId: string): Promise<void> {
  const row = await findPinned(FATHIMA);
  if (!row) return;
  await db.transaction(async (tx) => {
    await tx
      .insert(janazahConfirmationsTable)
      .values({ janazahId: row.id, userId: communityId })
      .onConflictDoNothing();
    const [counted] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(janazahConfirmationsTable)
      .where(eq(janazahConfirmationsTable.janazahId, row.id));
    const confirmationsCount = counted?.n ?? 0;
    const status =
      row.status === "mosque_verified"
        ? "mosque_verified"
        : confirmationsCount >= CONFIRMATIONS_REQUIRED
          ? "confirmed"
          : "reported";
    await tx.update(janazahsTable).set({ confirmationsCount, status }).where(eq(janazahsTable.id, row.id));
  });
}

/** One finished Janazah so the Past 24h tab is never empty. */
async function seedPastJanazah(memberId: string): Promise<void> {
  const [existing] = await db
    .select({ id: janazahsTable.id })
    .from(janazahsTable)
    .where(eq(janazahsTable.deceasedName, PAST_DEMO));
  if (existing) return;
  await db.insert(janazahsTable).values({
    deceasedName: PAST_DEMO,
    mosqueName: "Kottaimedu Pallivasal",
    locality: "Kottaimedu, Coimbatore",
    lat: 10.9946,
    lng: 76.9592,
    salahAnchor: "after_dhuhr",
    prayerTime: sql`now() - interval '${sql.raw(String(PAST_DEMO_HOURS_AGO))} hours'`,
    status: "confirmed",
    confirmationsCount: CONFIRMATIONS_REQUIRED,
    attendingCount: 64,
    isDemoPinned: false,
    createdBy: memberId,
  });
}

type SeedCommitment = {
  code: string;
  slotTitle: string;
  slotsCount: number;
  monthsCommitted: number;
  donorCity: string;
  minutesAgo: number;
};

// Leaves open slots on every line so a judge can still claim one.
const SEED_COMMITMENTS: SeedCommitment[] = [
  { code: "#CBE-06", slotTitle: "Monthly Grocery Kit", slotsCount: 1, monthsCommitted: 6, donorCity: "Coimbatore", minutesAgo: 18 },
  { code: "#ZONE-UKKADAM", slotTitle: "₹500 Monthly Share", slotsCount: 2, monthsCommitted: 6, donorCity: "London", minutesAgo: 52 },
  { code: "#CBE-06", slotTitle: "School Fees", slotsCount: 1, monthsCommitted: 12, donorCity: "Dubai", minutesAgo: 95 },
  { code: "#ZONE-UKKADAM", slotTitle: "₹100 Monthly Share", slotsCount: 3, monthsCommitted: 12, donorCity: "Chennai", minutesAgo: 160 },
  { code: "#CBE-06", slotTitle: "Rent Share", slotsCount: 1, monthsCommitted: 3, donorCity: "Bengaluru", minutesAgo: 240 },
  { code: "#ZONE-UKKADAM", slotTitle: "₹500 Monthly Share", slotsCount: 1, monthsCommitted: 12, donorCity: "Coimbatore", minutesAgo: 410 },
];

async function seedCommitments(communityId: string): Promise<void> {
  const [already] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(careCommitmentsTable)
    .where(eq(careCommitmentsTable.donorId, communityId));
  if ((already?.n ?? 0) > 0) return;

  await db.transaction(async (tx) => {
    const codes = [...new Set(SEED_COMMITMENTS.map((c) => c.code))];
    const plans = await tx
      .select({ id: carePlansTable.id, code: carePlansTable.anonymousCode })
      .from(carePlansTable)
      .where(inArray(carePlansTable.anonymousCode, codes))
      .for("update");
    if (plans.length !== codes.length) return;
    const slots = await tx
      .select()
      .from(careSlotsTable)
      .where(inArray(careSlotsTable.planId, plans.map((p) => p.id)))
      .for("update");

    const touchedSlots = new Set<string>();
    for (const c of SEED_COMMITMENTS) {
      const plan = plans.find((p) => p.code === c.code);
      const slot = slots.find((s) => s.planId === plan?.id && s.title === c.slotTitle);
      if (!plan || !slot) continue;
      // Respect real claims already made: never push a slot past its total.
      if (slot.slotsClaimed + c.slotsCount > slot.slotsTotal) continue;
      slot.slotsClaimed += c.slotsCount;
      await tx.insert(careCommitmentsTable).values({
        planId: plan.id,
        slotId: slot.id,
        donorId: communityId,
        donorCity: c.donorCity,
        amountInr: slot.unitAmountInr * c.slotsCount,
        monthsCommitted: c.monthsCommitted,
        slotsCount: c.slotsCount,
        createdAt: new Date(Date.now() - c.minutesAgo * 60000),
      });
      touchedSlots.add(slot.id);
    }

    for (const slotId of touchedSlots) {
      await tx
        .update(careSlotsTable)
        .set({
          slotsClaimed: sql`(select coalesce(sum(${careCommitmentsTable.slotsCount}), 0)::int from ${careCommitmentsTable} where ${careCommitmentsTable.slotId} = ${slotId})`,
        })
        .where(eq(careSlotsTable.id, slotId));
    }
    for (const plan of plans) {
      await tx
        .update(carePlansTable)
        .set({
          committedAmountInr: sql`(select coalesce(sum(${careCommitmentsTable.amountInr}), 0)::int from ${careCommitmentsTable} where ${careCommitmentsTable.planId} = ${plan.id})`,
        })
        .where(eq(carePlansTable.id, plan.id));
    }
  });
}

function monthLabel(monthsBack: number): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - monthsBack);
  return d.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function seedDistributionLogs(judgeId: string): Promise<void> {
  const [zone] = await db
    .select({ id: carePlansTable.id })
    .from(carePlansTable)
    .where(eq(carePlansTable.anonymousCode, "#ZONE-UKKADAM"));
  if (!zone) return;

  // On the standing zone pool: a new sole-breadwinner plan has no past months yet.
  const entries = [
    {
      planId: zone.id,
      monthLabel: monthLabel(3),
      summary: "Ration kits (rice, dal, oil, sugar) delivered to 3 widow households in Ukkadam.",
      amountDisbursedInr: 1500,
      verifiedByLabel: KAREEM_VERIFIED_BY,
      loggedAt: daysAgo(72),
    },
    {
      planId: zone.id,
      monthLabel: monthLabel(2),
      summary: "Monthly medicines and groceries for 2 elderly households; pharmacy bills on file with the masjid.",
      amountDisbursedInr: 1800,
      verifiedByLabel: TRUST_LABEL,
      loggedAt: daysAgo(41),
    },
    {
      planId: zone.id,
      monthLabel: monthLabel(1),
      summary: "Term school fees paid directly to the school office for 2 orphaned children; receipts on file.",
      amountDisbursedInr: 2000,
      verifiedByLabel: KAREEM_VERIFIED_BY,
      loggedAt: daysAgo(10),
    },
  ];

  const existing = await db
    .select({ summary: distributionLogsTable.summary })
    .from(distributionLogsTable)
    .where(inArray(distributionLogsTable.summary, entries.map((e) => e.summary)));
  const have = new Set(existing.map((e) => e.summary));
  const missing = entries.filter((e) => !have.has(e.summary));
  if (missing.length === 0) return;
  await db.insert(distributionLogsTable).values(missing.map((e) => ({ ...e, loggedBy: judgeId })));
}

/**
 * The seeded past notice would age out of the 24h window; keep it six hours
 * in the past so the Past 24h tab always has a card.
 */
async function rollPastDemo(): Promise<void> {
  await db
    .update(janazahsTable)
    .set({ prayerTime: sql`now() - interval '${sql.raw(String(PAST_DEMO_HOURS_AGO))} hours'` })
    .where(
      and(
        eq(janazahsTable.deceasedName, PAST_DEMO),
        eq(janazahsTable.isDemoPinned, false),
        lt(janazahsTable.prayerTime, sql`now() - interval '20 hours'`),
      ),
    );
}

/**
 * Demo-pinned notices never expire, so their prayer time is rolled forward a
 * day at a time once it has passed. Keeps demo cards showing an upcoming time.
 */
export async function rollDemoPrayerTimes(): Promise<void> {
  await rollPastDemo();
  await db
    .update(janazahsTable)
    .set({
      prayerTime: sql`${janazahsTable.prayerTime} + (ceil(extract(epoch from (now() - ${janazahsTable.prayerTime})) / 86400.0) * interval '1 day')`,
    })
    .where(and(eq(janazahsTable.isDemoPinned, true), lt(janazahsTable.prayerTime, new Date())));
}
