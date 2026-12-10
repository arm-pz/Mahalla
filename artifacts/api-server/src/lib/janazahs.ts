import { and, eq, inArray } from "drizzle-orm";
import {
  carePlansTable,
  db,
  janazahConfirmationsTable,
  janazahRsvpsTable,
  type JanazahRow,
} from "@workspace/db";
import { classifyJanazahWindow } from "@workspace/domain";

export interface Viewer {
  userId: string | null;
  attendeeKey: string | null;
}

export async function presentJanazahs(rows: JanazahRow[], viewer: Viewer) {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const nowIso = new Date().toISOString();

  const [plans, rsvps, confirmations] = await Promise.all([
    db
      .select({
        id: carePlansTable.id,
        code: carePlansTable.anonymousCode,
        janazahId: carePlansTable.linkedJanazahId,
      })
      .from(carePlansTable)
      .where(inArray(carePlansTable.linkedJanazahId, ids)),
    viewer.attendeeKey
      ? db
          .select({ janazahId: janazahRsvpsTable.janazahId })
          .from(janazahRsvpsTable)
          .where(
            and(
              inArray(janazahRsvpsTable.janazahId, ids),
              eq(janazahRsvpsTable.attendeeKey, viewer.attendeeKey),
            ),
          )
      : Promise.resolve([]),
    viewer.userId
      ? db
          .select({ janazahId: janazahConfirmationsTable.janazahId })
          .from(janazahConfirmationsTable)
          .where(
            and(
              inArray(janazahConfirmationsTable.janazahId, ids),
              eq(janazahConfirmationsTable.userId, viewer.userId),
            ),
          )
      : Promise.resolve([]),
  ]);

  const planByJanazah = new Map(plans.map((p) => [p.janazahId, p]));
  const attending = new Set(rsvps.map((r) => r.janazahId));
  const confirmed = new Set(confirmations.map((c) => c.janazahId));

  return rows.map((r) => {
    const prayerTimeIso = r.prayerTime.toISOString();
    const plan = planByJanazah.get(r.id);
    return {
      id: r.id,
      deceasedName: r.deceasedName,
      mosqueName: r.mosqueName,
      locality: r.locality,
      lat: r.lat,
      lng: r.lng,
      salahAnchor: r.salahAnchor,
      prayerTimeIso,
      posterUrl: r.posterUrl,
      status: r.status,
      confirmationsCount: r.confirmationsCount,
      verifiedByLabel: r.verifiedByLabel,
      attendingCount: r.attendingCount,
      linkedCarePlanId: plan?.id ?? null,
      linkedCarePlanCode: plan?.code ?? null,
      isDemoPinned: r.isDemoPinned,
      window: classifyJanazahWindow(prayerTimeIso, nowIso, r.isDemoPinned),
      createdAtIso: r.createdAt.toISOString(),
      viewerIsAttending: attending.has(r.id),
      viewerHasConfirmed: confirmed.has(r.id),
      viewerIsCreator: viewer.userId !== null && r.createdBy === viewer.userId,
    };
  });
}
