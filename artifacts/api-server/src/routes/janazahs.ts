import { Router, type IRouter } from "express";
import { and, asc, desc, eq, gte, lt, or, sql } from "drizzle-orm";
import {
  carePlansTable,
  careSlotsTable,
  db,
  janazahConfirmationsTable,
  janazahRsvpsTable,
  janazahsTable,
} from "@workspace/db";
import { CreateJanazahBody, ListJanazahsQueryParams } from "@workspace/api-zod";
import {
  ACTIVE_WINDOW_MINUTES,
  CONFIRMATIONS_REQUIRED,
  PAST_WINDOW_MINUTES,
} from "@workspace/domain";
import { ensureAttendeeKey, readAttendeeKey, requireUser, requireZoneRep } from "../lib/auth";
import { HttpError, uuidParam } from "../lib/http";
import { presentJanazahs, type Viewer } from "../lib/janazahs";
import {
  SOLE_BREADWINNER_DEFAULT_GOAL_INR,
  SOLE_BREADWINNER_DEFAULT_SLOTS,
  nextAnonymousCode,
} from "../lib/carePlans";

const router: IRouter = Router();

const MAX_FUTURE_DAYS = 14;

function viewerOf(req: Parameters<typeof readAttendeeKey>[0]): Viewer {
  return { userId: req.user?.id ?? null, attendeeKey: readAttendeeKey(req) };
}

function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60000);
}

const activeFilter = () =>
  or(eq(janazahsTable.isDemoPinned, true), gte(janazahsTable.prayerTime, minutesAgo(ACTIVE_WINDOW_MINUTES)));

const pastDayFilter = () =>
  and(
    eq(janazahsTable.isDemoPinned, false),
    lt(janazahsTable.prayerTime, minutesAgo(ACTIVE_WINDOW_MINUTES)),
    gte(janazahsTable.prayerTime, minutesAgo(PAST_WINDOW_MINUTES)),
  );

async function loadOne(id: string, viewer: Viewer) {
  const [row] = await db.select().from(janazahsTable).where(eq(janazahsTable.id, id));
  if (!row) throw new HttpError(404, "This Janazah notice was not found");
  const [presented] = await presentJanazahs([row], viewer);
  return presented;
}

router.get("/janazahs", async (req, res): Promise<void> => {
  const parsed = ListJanazahsQueryParams.safeParse(req.query);
  const window = parsed.success ? (parsed.data.window ?? "active") : "active";
  const where =
    window === "active" ? activeFilter() : window === "past_24h" ? pastDayFilter() : or(activeFilter(), pastDayFilter());
  const rows = await db
    .select()
    .from(janazahsTable)
    .where(where)
    .orderBy(window === "past_24h" ? desc(janazahsTable.prayerTime) : asc(janazahsTable.prayerTime))
    .limit(200);
  res.json(await presentJanazahs(rows, viewerOf(req)));
});

router.get("/janazahs/summary", async (_req, res): Promise<void> => {
  const [active] = await db
    .select({
      count: sql<number>`count(*)::int`,
      attending: sql<number>`coalesce(sum(${janazahsTable.attendingCount}), 0)::int`,
      verified: sql<number>`count(*) filter (where ${janazahsTable.status} = 'mosque_verified')::int`,
    })
    .from(janazahsTable)
    .where(activeFilter());
  const [past] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(janazahsTable)
    .where(pastDayFilter());
  res.json({
    activeCount: active?.count ?? 0,
    attendingTotal: active?.attending ?? 0,
    verifiedCount: active?.verified ?? 0,
    pastDayCount: past?.count ?? 0,
  });
});

router.post("/janazahs", requireUser, async (req, res): Promise<void> => {
  const parsed = CreateJanazahBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please fill in the name, mosque, locality, location and prayer time" });
    return;
  }
  const user = req.user!;
  const data = parsed.data;
  if (data.carePlan && user.role !== "zone_rep") {
    res.status(403).json({ error: "Only verified Zone Reps can attach a Sole-Breadwinner Care Plan" });
    return;
  }
  const prayerTime = new Date(data.prayerTimeIso);
  const now = Date.now();
  if (Number.isNaN(prayerTime.getTime())) {
    res.status(400).json({ error: "Enter a valid prayer time" });
    return;
  }
  if (
    prayerTime.getTime() < now - ACTIVE_WINDOW_MINUTES * 60000 ||
    prayerTime.getTime() > now + MAX_FUTURE_DAYS * 24 * 60 * 60000
  ) {
    res.status(400).json({ error: "Prayer time must be upcoming, within the next two weeks" });
    return;
  }

  const id = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(janazahsTable)
      .values({
        deceasedName: data.deceasedName.trim(),
        mosqueName: data.mosqueName.trim(),
        locality: data.locality.trim(),
        lat: data.lat,
        lng: data.lng,
        salahAnchor: data.salahAnchor,
        prayerTime,
        createdBy: user.id,
      })
      .returning({ id: janazahsTable.id });
    if (!created) throw new HttpError(500, "Could not post the notice");

    if (data.carePlan) {
      const [plan] = await tx
        .insert(carePlansTable)
        .values({
          anonymousCode: await nextAnonymousCode(tx, "sole_breadwinner"),
          kind: "sole_breadwinner",
          zoneName: user.zoneName ?? data.locality.trim(),
          trustOrMasjidLabel: user.displayLabel,
          householdSummary: data.carePlan.householdSummary.trim(),
          linkedJanazahId: created.id,
          goalAmountInr: SOLE_BREADWINNER_DEFAULT_GOAL_INR,
          createdBy: user.id,
        })
        .returning({ id: carePlansTable.id });
      if (!plan) throw new HttpError(500, "Could not create the care plan");
      await tx
        .insert(careSlotsTable)
        .values(SOLE_BREADWINNER_DEFAULT_SLOTS.map((s) => ({ ...s, planId: plan.id })));
    }
    return created.id;
  });

  res.status(201).json(await loadOne(id, viewerOf(req)));
});

router.get("/janazahs/:id", async (req, res): Promise<void> => {
  res.json(await loadOne(uuidParam(req), viewerOf(req)));
});

// Anonymous attendance toggle. The key comes from this browser's own cookie,
// so a caller can only ever add or remove their own RSVP.
router.post("/janazahs/:id/rsvp", async (req, res): Promise<void> => {
  const id = uuidParam(req);
  const attendeeKey = ensureAttendeeKey(req, res);
  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ id: janazahsTable.id })
      .from(janazahsTable)
      .where(eq(janazahsTable.id, id))
      .for("update");
    if (!row) throw new HttpError(404, "This Janazah notice was not found");
    const removed = await tx
      .delete(janazahRsvpsTable)
      .where(and(eq(janazahRsvpsTable.janazahId, id), eq(janazahRsvpsTable.attendeeKey, attendeeKey)))
      .returning({ janazahId: janazahRsvpsTable.janazahId });
    const existed = removed.length > 0;
    if (!existed) {
      await tx.insert(janazahRsvpsTable).values({ janazahId: id, attendeeKey }).onConflictDoNothing();
    }
    const [counted] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(janazahRsvpsTable)
      .where(eq(janazahRsvpsTable.janazahId, id));
    const attendingCount = counted?.n ?? 0;
    await tx.update(janazahsTable).set({ attendingCount }).where(eq(janazahsTable.id, id));
    return { attending: !existed, attendingCount };
  });
  res.json(result);
});

router.post("/janazahs/:id/confirm", requireUser, async (req, res): Promise<void> => {
  const id = uuidParam(req);
  const user = req.user!;
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ createdBy: janazahsTable.createdBy, status: janazahsTable.status })
      .from(janazahsTable)
      .where(eq(janazahsTable.id, id))
      .for("update");
    if (!row) throw new HttpError(404, "This Janazah notice was not found");
    if (row.createdBy !== null && row.createdBy === user.id) {
      throw new HttpError(409, "Creators cannot confirm their own Janazah notice");
    }
    const inserted = await tx
      .insert(janazahConfirmationsTable)
      .values({ janazahId: id, userId: user.id })
      .onConflictDoNothing()
      .returning({ userId: janazahConfirmationsTable.userId });
    if (inserted.length === 0) throw new HttpError(409, "You have already confirmed this notice");
    const [counted] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(janazahConfirmationsTable)
      .where(eq(janazahConfirmationsTable.janazahId, id));
    const confirmationsCount = counted?.n ?? 0;
    // Never downgrade a mosque-verified notice.
    const status =
      row.status === "mosque_verified"
        ? "mosque_verified"
        : confirmationsCount >= CONFIRMATIONS_REQUIRED
          ? "confirmed"
          : "reported";
    await tx.update(janazahsTable).set({ confirmationsCount, status }).where(eq(janazahsTable.id, id));
  });
  res.json(await loadOne(id, viewerOf(req)));
});

router.post("/janazahs/:id/verify", requireZoneRep, async (req, res): Promise<void> => {
  const id = uuidParam(req);
  const updated = await db
    .update(janazahsTable)
    .set({ status: "mosque_verified", verifiedByLabel: req.user!.displayLabel })
    .where(eq(janazahsTable.id, id))
    .returning({ id: janazahsTable.id });
  if (updated.length === 0) throw new HttpError(404, "This Janazah notice was not found");
  res.json(await loadOne(id, viewerOf(req)));
});

export default router;
