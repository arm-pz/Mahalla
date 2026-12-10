import { Router, type IRouter } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  careCommitmentsTable,
  carePlansTable,
  db,
  distributionLogsTable,
  masjidRegistrationsTable,
} from "@workspace/db";
import {
  CreateDistributionLogBody,
  CreateMasjidRegistrationBody,
  ListDistributionLogsQueryParams,
} from "@workspace/api-zod";
import { requireZoneRep } from "../lib/auth";
import { HttpError, isUuid } from "../lib/http";

const router: IRouter = Router();

const logColumns = {
  id: distributionLogsTable.id,
  planId: distributionLogsTable.planId,
  anonymousCode: carePlansTable.anonymousCode,
  zoneName: carePlansTable.zoneName,
  monthLabel: distributionLogsTable.monthLabel,
  summary: distributionLogsTable.summary,
  amountDisbursedInr: distributionLogsTable.amountDisbursedInr,
  verifiedByLabel: distributionLogsTable.verifiedByLabel,
  proofPhotoUrl: distributionLogsTable.proofPhotoUrl,
  loggedAt: distributionLogsTable.loggedAt,
};

router.get("/distribution-logs", async (req, res): Promise<void> => {
  const parsed = ListDistributionLogsQueryParams.safeParse(req.query);
  const zoneName = parsed.success ? parsed.data.zoneName : undefined;
  const planId = parsed.success ? parsed.data.planId : undefined;
  if (planId !== undefined && !isUuid(planId)) {
    res.json([]);
    return;
  }
  const rows = await db
    .select(logColumns)
    .from(distributionLogsTable)
    .innerJoin(carePlansTable, eq(carePlansTable.id, distributionLogsTable.planId))
    .where(
      and(
        zoneName ? eq(carePlansTable.zoneName, zoneName) : undefined,
        planId ? eq(distributionLogsTable.planId, planId) : undefined,
      ),
    )
    .orderBy(desc(distributionLogsTable.loggedAt))
    .limit(200);
  res.json(rows.map(({ loggedAt, ...r }) => ({ ...r, loggedAtIso: loggedAt.toISOString() })));
});

router.post("/distribution-logs", requireZoneRep, async (req, res): Promise<void> => {
  const parsed = CreateDistributionLogBody.safeParse(req.body);
  if (!parsed.success || !isUuid(parsed.data.planId)) {
    res.status(400).json({ error: "Choose a plan and enter the month, a summary and the amount delivered" });
    return;
  }
  const user = req.user!;
  const data = parsed.data;
  const [plan] = await db
    .select({ id: carePlansTable.id })
    .from(carePlansTable)
    .where(eq(carePlansTable.id, data.planId));
  if (!plan) throw new HttpError(404, "This care plan was not found");
  const [created] = await db
    .insert(distributionLogsTable)
    .values({
      planId: plan.id,
      monthLabel: data.monthLabel.trim(),
      summary: data.summary.trim(),
      amountDisbursedInr: data.amountDisbursedInr,
      verifiedByLabel: user.displayLabel,
      loggedBy: user.id,
    })
    .returning({ id: distributionLogsTable.id });
  if (!created) throw new HttpError(500, "Could not log the delivery");
  const [row] = await db
    .select(logColumns)
    .from(distributionLogsTable)
    .innerJoin(carePlansTable, eq(carePlansTable.id, distributionLogsTable.planId))
    .where(eq(distributionLogsTable.id, created.id));
  if (!row) throw new HttpError(500, "Could not log the delivery");
  const { loggedAt, ...rest } = row;
  res.status(201).json({ ...rest, loggedAtIso: loggedAt.toISOString() });
});

router.get("/ledger/summary", async (_req, res): Promise<void> => {
  const plans = await db
    .select({
      zoneName: carePlansTable.zoneName,
      plansCount: sql<number>`count(*)::int`,
      goalAmountInr: sql<number>`coalesce(sum(${carePlansTable.goalAmountInr}), 0)::int`,
      committedAmountInr: sql<number>`coalesce(sum(${carePlansTable.committedAmountInr}), 0)::int`,
    })
    .from(carePlansTable)
    .groupBy(carePlansTable.zoneName);
  const logs = await db
    .select({
      zoneName: carePlansTable.zoneName,
      disbursedInr: sql<number>`coalesce(sum(${distributionLogsTable.amountDisbursedInr}), 0)::int`,
      deliveriesCount: sql<number>`count(*)::int`,
    })
    .from(distributionLogsTable)
    .innerJoin(carePlansTable, eq(carePlansTable.id, distributionLogsTable.planId))
    .groupBy(carePlansTable.zoneName);
  const commitments = await db
    .select({
      zoneName: carePlansTable.zoneName,
      commitmentsCount: sql<number>`count(*)::int`,
    })
    .from(careCommitmentsTable)
    .innerJoin(carePlansTable, eq(carePlansTable.id, careCommitmentsTable.planId))
    .groupBy(carePlansTable.zoneName);

  const logsByZone = new Map(logs.map((l) => [l.zoneName, l]));
  const commitmentsByZone = new Map(commitments.map((c) => [c.zoneName, c.commitmentsCount]));
  const zones = plans
    .map((p) => ({
      zoneName: p.zoneName,
      plansCount: p.plansCount,
      goalAmountInr: p.goalAmountInr,
      committedAmountInr: p.committedAmountInr,
      disbursedInr: logsByZone.get(p.zoneName)?.disbursedInr ?? 0,
      deliveriesCount: logsByZone.get(p.zoneName)?.deliveriesCount ?? 0,
      commitmentsCount: commitmentsByZone.get(p.zoneName) ?? 0,
    }))
    .sort((a, b) => b.goalAmountInr - a.goalAmountInr);

  res.json({
    totalDisbursedInr: zones.reduce((n, z) => n + z.disbursedInr, 0),
    deliveriesCount: zones.reduce((n, z) => n + z.deliveriesCount, 0),
    totalCommittedInr: zones.reduce((n, z) => n + z.committedAmountInr, 0),
    totalGoalInr: zones.reduce((n, z) => n + z.goalAmountInr, 0),
    zones,
  });
});

function presentRegistration(r: typeof masjidRegistrationsTable.$inferSelect) {
  return {
    id: r.id,
    orgName: r.orgName,
    zoneName: r.zoneName,
    contactName: r.contactName,
    contactInfo: r.contactInfo,
    notes: r.notes,
    createdAtIso: r.createdAt.toISOString(),
  };
}

// Contact details are readable by Zone Reps only.
router.get("/masjid-registrations", requireZoneRep, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(masjidRegistrationsTable)
    .orderBy(desc(masjidRegistrationsTable.createdAt))
    .limit(200);
  res.json(rows.map(presentRegistration));
});

// Public intake. Throttled per IP because it needs no login.
const recentByIp = new Map<string, number[]>();
const MAX_PER_HOUR = 5;

router.post("/masjid-registrations", async (req, res): Promise<void> => {
  const parsed = CreateMasjidRegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please fill in the organisation, zone, contact name and contact details" });
    return;
  }
  const ip = req.ip ?? "unknown";
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((t) => t > now - 60 * 60 * 1000);
  if (recent.length >= MAX_PER_HOUR) {
    res.status(429).json({ error: "Too many registrations from this device. Please try again later." });
    return;
  }
  recent.push(now);
  recentByIp.set(ip, recent);
  if (recentByIp.size > 5000) recentByIp.clear();

  const data = parsed.data;
  const [created] = await db
    .insert(masjidRegistrationsTable)
    .values({
      orgName: data.orgName.trim(),
      zoneName: data.zoneName.trim(),
      contactName: data.contactName.trim(),
      contactInfo: data.contactInfo.trim(),
      notes: data.notes?.trim() || null,
    })
    .returning();
  if (!created) throw new HttpError(500, "Could not save the registration");
  res.status(201).json(presentRegistration(created));
});

export default router;
