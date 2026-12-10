import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import {
  careCommitmentsTable,
  carePlansTable,
  careSlotsTable,
  db,
  janazahsTable,
  publicCareCommitmentFeed,
} from "@workspace/db";
import {
  CreateCareCommitmentBody,
  CreateCarePlanBody,
  ListCarePlansQueryParams,
  ListPublicCommitmentFeedQueryParams,
} from "@workspace/api-zod";
import { calculateCommitmentTotal } from "@workspace/domain";
import { requireUser, requireZoneRep } from "../lib/auth";
import { HttpError, isUuid, uuidParam } from "../lib/http";
import { nextAnonymousCode, presentCarePlans } from "../lib/carePlans";

const router: IRouter = Router();

const KIND_ORDER = sql`case ${carePlansTable.kind} when 'sole_breadwinner' then 0 when 'collective_zone_fund' then 1 else 2 end`;

router.get("/care-plans", async (req, res): Promise<void> => {
  const parsed = ListCarePlansQueryParams.safeParse(req.query);
  const kind = parsed.success ? parsed.data.kind : undefined;
  const plans = await db
    .select()
    .from(carePlansTable)
    .where(kind ? eq(carePlansTable.kind, kind) : undefined)
    .orderBy(KIND_ORDER, desc(carePlansTable.createdAt))
    .limit(200);
  res.json(await presentCarePlans(plans));
});

router.get("/care-plans/summary", async (_req, res): Promise<void> => {
  const [plans] = await db
    .select({
      plansCount: sql<number>`count(*)::int`,
      householdsCount: sql<number>`count(*) filter (where ${carePlansTable.kind} = 'sole_breadwinner')::int`,
      goalAmountInr: sql<number>`coalesce(sum(${carePlansTable.goalAmountInr}), 0)::int`,
      committedAmountInr: sql<number>`coalesce(sum(${carePlansTable.committedAmountInr}), 0)::int`,
      fullyCoveredCount: sql<number>`count(*) filter (where ${carePlansTable.status} = 'fully_covered')::int`,
    })
    .from(carePlansTable);
  const [slots] = await db
    .select({
      open: sql<number>`coalesce(sum(greatest(${careSlotsTable.slotsTotal} - ${careSlotsTable.slotsClaimed}, 0)), 0)::int`,
    })
    .from(careSlotsTable);
  const [commitments] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(publicCareCommitmentFeed);
  const cities = await db
    .select({
      city: careCommitmentsTable.donorCity,
      latest: sql<Date>`max(${careCommitmentsTable.createdAt})`,
    })
    .from(careCommitmentsTable)
    .where(sql`${careCommitmentsTable.donorCity} is not null`)
    .groupBy(careCommitmentsTable.donorCity)
    .orderBy(sql`max(${careCommitmentsTable.createdAt}) desc`)
    .limit(30);
  res.json({
    plansCount: plans?.plansCount ?? 0,
    householdsCount: plans?.householdsCount ?? 0,
    goalAmountInr: plans?.goalAmountInr ?? 0,
    committedAmountInr: plans?.committedAmountInr ?? 0,
    fullyCoveredCount: plans?.fullyCoveredCount ?? 0,
    commitmentsCount: commitments?.n ?? 0,
    openSlotsCount: slots?.open ?? 0,
    donorCities: cities.map((c) => c.city).filter((c): c is string => !!c),
  });
});

router.post("/care-plans", requireZoneRep, async (req, res): Promise<void> => {
  const parsed = CreateCarePlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please complete the plan details and add at least one slot" });
    return;
  }
  const user = req.user!;
  const data = parsed.data;
  if (data.linkedJanazahId !== undefined && !isUuid(data.linkedJanazahId)) {
    res.status(400).json({ error: "Linked Janazah was not found" });
    return;
  }
  const planId = await db.transaction(async (tx) => {
    if (data.linkedJanazahId) {
      const [janazah] = await tx
        .select({ id: janazahsTable.id })
        .from(janazahsTable)
        .where(eq(janazahsTable.id, data.linkedJanazahId));
      if (!janazah) throw new HttpError(400, "Linked Janazah was not found");
      const [existing] = await tx
        .select({ id: carePlansTable.id })
        .from(carePlansTable)
        .where(eq(carePlansTable.linkedJanazahId, data.linkedJanazahId));
      if (existing) throw new HttpError(409, "That Janazah already has a care plan");
    }
    const [plan] = await tx
      .insert(carePlansTable)
      .values({
        anonymousCode: await nextAnonymousCode(tx, data.kind),
        kind: data.kind,
        zoneName: data.zoneName.trim(),
        trustOrMasjidLabel: user.displayLabel,
        householdSummary: data.householdSummary.trim(),
        linkedJanazahId: data.linkedJanazahId ?? null,
        goalAmountInr: data.goalAmountInr,
        createdBy: user.id,
      })
      .returning({ id: carePlansTable.id });
    if (!plan) throw new HttpError(500, "Could not create the care plan");
    await tx.insert(careSlotsTable).values(
      data.slots.map((s) => ({
        planId: plan.id,
        category: s.category,
        title: s.title.trim(),
        unitAmountInr: s.unitAmountInr,
        slotsTotal: s.slotsTotal,
        cadence: s.cadence,
      })),
    );
    return plan.id;
  });
  const plans = await db.select().from(carePlansTable).where(eq(carePlansTable.id, planId));
  const [presented] = await presentCarePlans(plans);
  res.status(201).json(presented);
});

router.get("/care-plans/:id", async (req, res): Promise<void> => {
  const plans = await db.select().from(carePlansTable).where(eq(carePlansTable.id, uuidParam(req)));
  const [presented] = await presentCarePlans(plans);
  if (!presented) throw new HttpError(404, "This care plan was not found");
  res.json(presented);
});

// Commitment ledger write. Everything the spec's validate/sync triggers did
// happens here inside one transaction: lock the plan and slot, check the slot
// belongs to the plan, reject over-claims, compute the amount on the server
// (never trusted from the client), then recompute the totals.
router.post("/care-plans/:id/commitments", requireUser, async (req, res): Promise<void> => {
  const planId = uuidParam(req);
  const parsed = CreateCareCommitmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a slot and a duration to commit" });
    return;
  }
  const user = req.user!;
  const data = parsed.data;
  if (data.slotId !== undefined && !isUuid(data.slotId)) {
    res.status(400).json({ error: "Care slot not found" });
    return;
  }
  const donorCity = data.donorCity?.trim() || null;

  const receipt = await db.transaction(async (tx) => {
    const [plan] = await tx.select().from(carePlansTable).where(eq(carePlansTable.id, planId)).for("update");
    if (!plan) throw new HttpError(404, "This care plan was not found");

    let slotTitle: string | null = null;
    let amountInr: number;
    let monthsCommitted = data.monthsCommitted;
    let slotsCount = data.slotsCount;
    let cadence: "monthly" | "one_time" = plan.kind === "zakat_ul_fitr" ? "one_time" : "monthly";

    if (data.slotId) {
      const [slot] = await tx.select().from(careSlotsTable).where(eq(careSlotsTable.id, data.slotId)).for("update");
      if (!slot) throw new HttpError(404, "Care slot not found");
      if (slot.planId !== plan.id) throw new HttpError(409, "Slot does not belong to plan");
      if (slot.slotsClaimed + slotsCount > slot.slotsTotal) {
        throw new HttpError(409, "Not enough open slots remaining");
      }
      amountInr = slot.unitAmountInr * slotsCount;
      if (data.amountInr !== undefined && data.amountInr !== amountInr) {
        throw new HttpError(409, "Commitment amount must equal the slot amount times the number of slots");
      }
      cadence = slot.cadence === "one_time" ? "one_time" : "monthly";
      slotTitle = slot.title;
    } else {
      if (data.amountInr === undefined) throw new HttpError(400, "Enter an amount of at least ₹100");
      amountInr = data.amountInr;
      slotsCount = 1;
    }
    if (cadence === "one_time") monthsCommitted = 1;
    if (amountInr > 10_000_000) throw new HttpError(400, "That amount is too large for a single commitment");

    const [created] = await tx
      .insert(careCommitmentsTable)
      .values({
        planId: plan.id,
        slotId: data.slotId ?? null,
        donorId: user.id,
        donorCity,
        amountInr,
        monthsCommitted,
        slotsCount,
      })
      .returning({ id: careCommitmentsTable.id, createdAt: careCommitmentsTable.createdAt });
    if (!created) throw new HttpError(500, "Could not log the commitment");

    if (data.slotId) {
      await tx
        .update(careSlotsTable)
        .set({
          slotsClaimed: sql`(select coalesce(sum(${careCommitmentsTable.slotsCount}), 0)::int from ${careCommitmentsTable} where ${careCommitmentsTable.slotId} = ${data.slotId})`,
        })
        .where(eq(careSlotsTable.id, data.slotId));
    }
    await tx
      .update(carePlansTable)
      .set({
        committedAmountInr: sql`(select coalesce(sum(${careCommitmentsTable.amountInr}), 0)::int from ${careCommitmentsTable} where ${careCommitmentsTable.planId} = ${plan.id})`,
      })
      .where(eq(carePlansTable.id, plan.id));

    const totals = calculateCommitmentTotal(amountInr, 1, monthsCommitted, cadence);
    return {
      id: created.id,
      planId: plan.id,
      anonymousCode: plan.anonymousCode,
      slotTitle,
      perPeriodInr: totals.perPeriodInr,
      totalInr: totals.totalInr,
      monthsCommitted,
      slotsCount,
      trustOrMasjidLabel: plan.trustOrMasjidLabel,
      coordinationNote:
        cadence === "one_time"
          ? `Commitment logged. Coordinate the transfer with ${plan.trustOrMasjidLabel}`
          : `Commitment logged. Coordinate monthly transfer with ${plan.trustOrMasjidLabel}`,
      createdAtIso: created.createdAt.toISOString(),
    };
  });

  res.status(201).json(receipt);
});

// Public feed reads only from the donor-private view: no donor identity.
router.get("/commitments/feed", async (req, res): Promise<void> => {
  const parsed = ListPublicCommitmentFeedQueryParams.safeParse(req.query);
  const planId = parsed.success ? parsed.data.planId : undefined;
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;
  if (planId !== undefined && !isUuid(planId)) {
    res.json([]);
    return;
  }
  const rows = await db
    .select({
      id: publicCareCommitmentFeed.id,
      planId: publicCareCommitmentFeed.planId,
      anonymousCode: carePlansTable.anonymousCode,
      zoneName: carePlansTable.zoneName,
      slotTitle: careSlotsTable.title,
      donorCity: publicCareCommitmentFeed.donorCity,
      amountInr: publicCareCommitmentFeed.amountInr,
      monthsCommitted: publicCareCommitmentFeed.monthsCommitted,
      slotsCount: publicCareCommitmentFeed.slotsCount,
      createdAt: publicCareCommitmentFeed.createdAt,
    })
    .from(publicCareCommitmentFeed)
    .innerJoin(carePlansTable, eq(carePlansTable.id, publicCareCommitmentFeed.planId))
    .leftJoin(careSlotsTable, eq(careSlotsTable.id, publicCareCommitmentFeed.slotId))
    .where(planId ? eq(publicCareCommitmentFeed.planId, planId) : undefined)
    .orderBy(desc(publicCareCommitmentFeed.createdAt))
    .limit(limit);
  res.json(rows.map(({ createdAt, ...r }) => ({ ...r, createdAtIso: createdAt.toISOString() })));
});

router.get("/commitments/mine", requireUser, async (req, res): Promise<void> => {
  const rows = await db
    .select({
      id: careCommitmentsTable.id,
      planId: careCommitmentsTable.planId,
      anonymousCode: carePlansTable.anonymousCode,
      zoneName: carePlansTable.zoneName,
      trustOrMasjidLabel: carePlansTable.trustOrMasjidLabel,
      slotTitle: careSlotsTable.title,
      amountInr: careCommitmentsTable.amountInr,
      monthsCommitted: careCommitmentsTable.monthsCommitted,
      slotsCount: careCommitmentsTable.slotsCount,
      createdAt: careCommitmentsTable.createdAt,
    })
    .from(careCommitmentsTable)
    .innerJoin(carePlansTable, eq(carePlansTable.id, careCommitmentsTable.planId))
    .leftJoin(careSlotsTable, eq(careSlotsTable.id, careCommitmentsTable.slotId))
    .where(eq(careCommitmentsTable.donorId, req.user!.id))
    .orderBy(desc(careCommitmentsTable.createdAt))
    .limit(200);
  res.json(
    rows.map(({ createdAt, ...r }) => ({
      ...r,
      totalInr: r.amountInr * r.monthsCommitted,
      createdAtIso: createdAt.toISOString(),
    })),
  );
});

export default router;
