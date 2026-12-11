/**
 * Static demo backend. Only bundled when VITE_DEMO=1 (the claude.ai artifact
 * and the Cloudflare static deploy). It answers the app's /api/* calls in the
 * browser with the same rules as artifacts/api-server, over the same seed data.
 * State lives in this browser's localStorage; nothing is shared between visitors.
 */
import {
  ACTIVE_WINDOW_MINUTES,
  CONFIRMATIONS_REQUIRED,
  PAST_WINDOW_MINUTES,
  calculateCommitmentTotal,
  classifyJanazahWindow,
  computeSlotRemaining,
} from "@workspace/domain";

const STORE_KEY = "mahalla-demo-v1";
const SESSION_KEY = "mahalla-demo-session";
const ATTENDEE_KEY = "mahalla-demo-attendee";
const DEMO_PASSWORD = "BuildGood2026!";
const ZONE = "Ukkadam";
const TRUST_LABEL = "Ukkadam Zone Rep · Mahalla Care Trust";
const MASJID = "Ukkadam Jamia Masjid";
const PAST_NAME = "Haji Mohammed Ismail (demo)";
const H = 3600_000;
const MIN = 60_000;
const DAY = 24 * H;

type Role = "member" | "zone_rep";
interface User { id: string; email: string; password: string; role: Role; displayLabel: string; zoneName: string | null }
interface Janazah {
  id: string; deceasedName: string; mosqueName: string; locality: string; lat: number; lng: number;
  salahAnchor: string; prayerTime: number; status: string; verifiedByLabel: string | null;
  attendingCount: number; confirmationsCount: number; isDemoPinned: boolean; createdBy: string | null; createdAt: number;
}
interface Plan {
  id: string; anonymousCode: string; kind: string; zoneName: string; trustOrMasjidLabel: string; householdSummary: string;
  linkedJanazahId: string | null; goalAmountInr: number; committedAmountInr: number; createdBy: string | null; createdAt: number;
}
interface Slot { id: string; planId: string; category: string; title: string; unitAmountInr: number; slotsTotal: number; slotsClaimed: number; cadence: string; createdAt: number }
interface Commitment { id: string; planId: string; slotId: string | null; donorId: string; donorCity: string | null; amountInr: number; monthsCommitted: number; slotsCount: number; createdAt: number }
interface Log { id: string; planId: string; monthLabel: string; summary: string; amountDisbursedInr: number; verifiedByLabel: string; proofPhotoUrl: string | null; loggedBy: string | null; loggedAt: number }
interface Registration { id: string; orgName: string; zoneName: string; contactName: string; contactInfo: string; notes: string | null; createdAt: number }
interface Store {
  users: User[]; janazahs: Janazah[]; rsvps: { janazahId: string; key: string }[]; confirmations: { janazahId: string; userId: string }[];
  plans: Plan[]; slots: Slot[]; commitments: Commitment[]; logs: Log[]; registrations: Registration[];
}

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`);
const quarterHour = (t: number) => Math.round(t / (15 * MIN)) * 15 * MIN;

function monthLabel(monthsBack: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsBack);
  return d.toLocaleString("en-US", { month: "long", year: "numeric" });
}

function seed(): Store {
  const now = Date.now();
  const judge: User = { id: uid(), email: "judge@demo.app", password: DEMO_PASSWORD, role: "zone_rep", displayLabel: TRUST_LABEL, zoneName: ZONE };
  const member: User = { id: uid(), email: "member@demo.app", password: DEMO_PASSWORD, role: "member", displayLabel: "Coimbatore Neighbor", zoneName: null };
  const community: User = { id: uid(), email: "community-seed@demo.app", password: uid(), role: "member", displayLabel: "Community Donors", zoneName: null };
  const base = { posterUrl: null, createdAt: now };
  const kareem: Janazah = { ...base, id: uid(), deceasedName: "Abdul Kareem (demo)", mosqueName: MASJID, locality: "Ukkadam, Coimbatore", lat: 10.9905, lng: 76.9612, salahAnchor: "after_asr", prayerTime: quarterHour(now + 3 * H), status: "mosque_verified", verifiedByLabel: MASJID, attendingCount: 37, confirmationsCount: 0, isDemoPinned: true, createdBy: member.id };
  const fathima: Janazah = { ...base, id: uid(), deceasedName: "Fathima Beevi (demo)", mosqueName: "Karumbukadai Masjid", locality: "Karumbukadai, Coimbatore", lat: 10.9789, lng: 76.9689, salahAnchor: "after_maghrib", prayerTime: quarterHour(now + 6 * H), status: "reported", verifiedByLabel: null, attendingCount: 0, confirmationsCount: 1, isDemoPinned: true, createdBy: member.id };
  const past: Janazah = { ...base, id: uid(), deceasedName: PAST_NAME, mosqueName: "Kottaimedu Pallivasal", locality: "Kottaimedu, Coimbatore", lat: 10.9946, lng: 76.9592, salahAnchor: "after_dhuhr", prayerTime: now - 6 * H, status: "confirmed", verifiedByLabel: null, attendingCount: 64, confirmationsCount: CONFIRMATIONS_REQUIRED, isDemoPinned: false, createdBy: member.id };

  const plan = (p: Omit<Plan, "id" | "committedAmountInr" | "createdBy" | "createdAt" | "zoneName" | "trustOrMasjidLabel">, ageMs: number): Plan =>
    ({ ...p, id: uid(), committedAmountInr: 0, createdBy: judge.id, createdAt: now - ageMs, zoneName: ZONE, trustOrMasjidLabel: TRUST_LABEL });
  const cbe06 = plan({ anonymousCode: "#CBE-06", kind: "sole_breadwinner", householdSummary: "Widow and three school-age children. The sole earner has passed away.", linkedJanazahId: kareem.id, goalAmountInr: 7000 }, 3 * MIN);
  const zone = plan({ anonymousCode: "#ZONE-UKKADAM", kind: "collective_zone_fund", householdSummary: "Standing monthly pool for widows, orphans and elderly households across the Ukkadam zone.", linkedJanazahId: null, goalAmountInr: 15000 }, 2 * MIN);
  const fitr = plan({ anonymousCode: "#CBE-08", kind: "zakat_ul_fitr", householdSummary: "Family of five. One-time Ramadan ration kit before Eid.", linkedJanazahId: null, goalAmountInr: 1500 }, MIN);

  let order = 0;
  const slot = (planId: string, category: string, title: string, unitAmountInr: number, slotsTotal: number, cadence: string): Slot =>
    ({ id: uid(), planId, category, title, unitAmountInr, slotsTotal, slotsClaimed: 0, cadence, createdAt: now + order++ });
  const slots = [
    ...SOLE_SLOTS.map((s) => slot(cbe06.id, s.category, s.title, s.unitAmountInr, s.slotsTotal, s.cadence)),
    slot(zone.id, "micro_pool", "₹100 Monthly Share", 100, 50, "monthly"),
    slot(zone.id, "micro_pool", "₹500 Monthly Share", 500, 20, "monthly"),
    slot(fitr.id, "fitr_ration", "Fitr Ration Kit", 1500, 1, "one_time"),
  ];

  const s: Store = {
    users: [judge, member, community], janazahs: [kareem, fathima, past],
    rsvps: Array.from({ length: 37 }, (_, i) => ({ janazahId: kareem.id, key: `seed-demo-rsvp-${String(i + 1).padStart(3, "0")}` })),
    confirmations: [{ janazahId: fathima.id, userId: community.id }],
    plans: [cbe06, zone, fitr], slots, commitments: [], logs: [], registrations: [],
  };

  const seeded: [Plan, string, number, number, string, number][] = [
    [cbe06, "Monthly Grocery Kit", 1, 6, "Coimbatore", 18], [zone, "₹500 Monthly Share", 2, 6, "London", 52],
    [cbe06, "School Fees", 1, 12, "Dubai", 95], [zone, "₹100 Monthly Share", 3, 12, "Chennai", 160],
    [cbe06, "Rent Share", 1, 3, "Bengaluru", 240], [zone, "₹500 Monthly Share", 1, 12, "Coimbatore", 410],
  ];
  for (const [p, title, count, months, city, minsAgo] of seeded) {
    const sl = slots.find((x) => x.planId === p.id && x.title === title)!;
    s.commitments.push({ id: uid(), planId: p.id, slotId: sl.id, donorId: community.id, donorCity: city, amountInr: sl.unitAmountInr * count, monthsCommitted: months, slotsCount: count, createdAt: now - minsAgo * MIN });
  }
  recount(s);

  const log = (monthsBack: number, summary: string, amount: number, by: string, daysAgo: number): Log =>
    ({ id: uid(), planId: zone.id, monthLabel: monthLabel(monthsBack), summary, amountDisbursedInr: amount, verifiedByLabel: by, proofPhotoUrl: null, loggedBy: judge.id, loggedAt: now - daysAgo * DAY });
  s.logs = [
    log(3, "Ration kits (rice, dal, oil, sugar) delivered to 3 widow households in Ukkadam.", 1500, MASJID, 72),
    log(2, "Monthly medicines and groceries for 2 elderly households; pharmacy bills on file with the masjid.", 1800, TRUST_LABEL, 41),
    log(1, "Term school fees paid directly to the school office for 2 orphaned children; receipts on file.", 2000, MASJID, 10),
  ];
  return s;
}

const SOLE_SLOTS = [
  { category: "grocery_kit", title: "Monthly Grocery Kit", unitAmountInr: 1000, slotsTotal: 3, cadence: "monthly" },
  { category: "school_fees", title: "School Fees", unitAmountInr: 1500, slotsTotal: 2, cadence: "monthly" },
  { category: "rent_utilities", title: "Rent Share", unitAmountInr: 500, slotsTotal: 2, cadence: "monthly" },
];

function recount(s: Store): void {
  for (const sl of s.slots) sl.slotsClaimed = s.commitments.filter((c) => c.slotId === sl.id).reduce((n, c) => n + c.slotsCount, 0);
  for (const p of s.plans) p.committedAmountInr = s.commitments.filter((c) => c.planId === p.id).reduce((n, c) => n + c.amountInr, 0);
}

const mem = new Map<string, string>();
function lsGet(k: string): string | null {
  try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; }
}
function lsSet(k: string, v: string | null): void {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { if (v === null) mem.delete(k); else mem.set(k, v); }
}

let store: Store | null = null;
function load(): Store {
  if (!store) {
    try { store = JSON.parse(lsGet(STORE_KEY) ?? "null") as Store | null; } catch { store = null; }
    if (!store || !Array.isArray(store.janazahs)) store = seed();
  }
  // Same roll-forward as the server: pinned notices stay upcoming, the past one stays in the 24h tab.
  const now = Date.now();
  for (const j of store.janazahs) {
    if (j.isDemoPinned && j.prayerTime < now) j.prayerTime += Math.ceil((now - j.prayerTime) / DAY) * DAY;
    if (!j.isDemoPinned && j.deceasedName === PAST_NAME && j.prayerTime < now - 20 * H) j.prayerTime = now - 6 * H;
  }
  return store;
}
const save = () => store && lsSet(STORE_KEY, JSON.stringify(store));

function sessionUser(s: Store) {
  const id = lsGet(SESSION_KEY);
  const u = id ? s.users.find((x) => x.id === id) : undefined;
  return u ? { id: u.id, email: u.email, role: u.role, displayLabel: u.displayLabel, zoneName: u.zoneName } : null;
}
function attendeeKey(create: boolean): string | null {
  let k = lsGet(ATTENDEE_KEY);
  if (!k && create) { k = `att-${uid()}`; lsSet(ATTENDEE_KEY, k); }
  return k;
}

function presentJanazah(s: Store, j: Janazah, viewer: ReturnType<typeof sessionUser>) {
  const prayerTimeIso = new Date(j.prayerTime).toISOString();
  const plan = s.plans.find((p) => p.linkedJanazahId === j.id);
  const key = attendeeKey(false);
  return {
    id: j.id, deceasedName: j.deceasedName, mosqueName: j.mosqueName, locality: j.locality, lat: j.lat, lng: j.lng,
    salahAnchor: j.salahAnchor, prayerTimeIso, posterUrl: null, status: j.status, confirmationsCount: j.confirmationsCount,
    verifiedByLabel: j.verifiedByLabel, attendingCount: j.attendingCount, linkedCarePlanId: plan?.id ?? null,
    linkedCarePlanCode: plan?.anonymousCode ?? null, isDemoPinned: j.isDemoPinned,
    window: classifyJanazahWindow(prayerTimeIso, new Date().toISOString(), j.isDemoPinned),
    createdAtIso: new Date(j.createdAt).toISOString(),
    viewerIsAttending: !!key && s.rsvps.some((r) => r.janazahId === j.id && r.key === key),
    viewerHasConfirmed: !!viewer && s.confirmations.some((c) => c.janazahId === j.id && c.userId === viewer.id),
    viewerIsCreator: !!viewer && j.createdBy === viewer.id,
  };
}

function presentPlans(s: Store, plans: Plan[]) {
  return plans.map((p) => ({
    id: p.id, anonymousCode: p.anonymousCode, kind: p.kind, zoneName: p.zoneName, trustOrMasjidLabel: p.trustOrMasjidLabel,
    householdSummary: p.householdSummary, linkedJanazahId: p.linkedJanazahId, goalAmountInr: p.goalAmountInr,
    committedAmountInr: p.committedAmountInr, status: planStatus(p), createdAtIso: new Date(p.createdAt).toISOString(),
    slots: s.slots.filter((x) => x.planId === p.id).sort((a, b) => a.createdAt - b.createdAt || a.unitAmountInr - b.unitAmountInr).map((x) => ({
      id: x.id, planId: x.planId, category: x.category, title: x.title, unitAmountInr: x.unitAmountInr, slotsTotal: x.slotsTotal,
      slotsClaimed: x.slotsClaimed, slotsRemaining: computeSlotRemaining(x.slotsTotal, x.slotsClaimed), cadence: x.cadence,
    })),
  }));
}
const planStatus = (p: Plan) => (p.committedAmountInr >= p.goalAmountInr ? "fully_covered" : p.committedAmountInr > 0 ? "partially_covered" : "open");
const KIND_ORDER: Record<string, number> = { sole_breadwinner: 0, collective_zone_fund: 1 };
const KIND_PREFIX: Record<string, string> = { sole_breadwinner: "CARE", collective_zone_fund: "ZONE", zakat_ul_fitr: "FITR" };
const nextCode = (s: Store, kind: string) => `#${KIND_PREFIX[kind] ?? "CARE"}-${String(s.plans.length + 1).padStart(2, "0")}${Math.floor(Math.random() * 90 + 10)}`;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const int = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? v : NaN);

function requireUser(s: Store) {
  const u = sessionUser(s);
  if (!u) throw new HttpError(401, "Please sign in first");
  return u;
}
function requireZoneRep(s: Store) {
  const u = requireUser(s);
  if (u.role !== "zone_rep") throw new HttpError(403, "Only verified Zone Reps can do this");
  return u;
}
function findJanazah(s: Store, id: string) {
  const j = s.janazahs.find((x) => x.id === id);
  if (!j) throw new HttpError(404, "This Janazah notice was not found");
  return j;
}

type Body = Record<string, unknown>;
type Handler = (s: Store, ctx: { params: string[]; query: URLSearchParams; body: Body }) => unknown;
const routes: [string, RegExp, Handler, number?][] = [];
const on = (method: string, path: string, h: Handler, created?: number) =>
  routes.push([method, new RegExp(`^${path.replace(/:id/g, "([^/]+)")}$`), h, created]);

on("GET", "/healthz", () => ({ status: "ok" }));
on("GET", "/auth/me", (s) => ({ user: sessionUser(s) }));
on("POST", "/auth/login", (s, { body }) => {
  const email = str(body.email).toLowerCase();
  const u = s.users.find((x) => x.email === email);
  if (!u || u.password !== body.password) throw new HttpError(401, "Incorrect email or password");
  lsSet(SESSION_KEY, u.id);
  return { user: sessionUser(s) };
});
on("POST", "/auth/signup", (s, { body }) => {
  const email = str(body.email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof body.password !== "string" || body.password.length < 8)
    throw new HttpError(400, "Enter a valid email and a password of at least 8 characters");
  if (s.users.some((x) => x.email === email)) throw new HttpError(409, "That email is already registered. Try signing in.");
  const u: User = { id: uid(), email, password: body.password, role: "member", displayLabel: str(body.displayLabel) || "Community Member", zoneName: null };
  s.users.push(u);
  lsSet(SESSION_KEY, u.id);
  return { user: sessionUser(s) };
}, 201);
on("POST", "/auth/logout", () => { lsSet(SESSION_KEY, null); return { user: null }; });

const activeJ = (j: Janazah, now: number) => j.isDemoPinned || j.prayerTime >= now - ACTIVE_WINDOW_MINUTES * MIN;
const pastJ = (j: Janazah, now: number) => !j.isDemoPinned && j.prayerTime < now - ACTIVE_WINDOW_MINUTES * MIN && j.prayerTime >= now - PAST_WINDOW_MINUTES * MIN;

on("GET", "/janazahs", (s, { query }) => {
  const w = query.get("window") ?? "active";
  const now = Date.now();
  const rows = s.janazahs.filter((j) => (w === "active" ? activeJ(j, now) : w === "past_24h" ? pastJ(j, now) : activeJ(j, now) || pastJ(j, now)));
  rows.sort((a, b) => (w === "past_24h" ? b.prayerTime - a.prayerTime : a.prayerTime - b.prayerTime));
  const v = sessionUser(s);
  return rows.map((j) => presentJanazah(s, j, v));
});
on("GET", "/janazahs/summary", (s) => {
  const now = Date.now();
  const active = s.janazahs.filter((j) => activeJ(j, now));
  return {
    activeCount: active.length, attendingTotal: active.reduce((n, j) => n + j.attendingCount, 0),
    verifiedCount: active.filter((j) => j.status === "mosque_verified").length, pastDayCount: s.janazahs.filter((j) => pastJ(j, now)).length,
  };
});
on("POST", "/janazahs", (s, { body }) => {
  const u = requireUser(s);
  const name = str(body.deceasedName), mosque = str(body.mosqueName), locality = str(body.locality);
  const lat = Number(body.lat), lng = Number(body.lng), when = new Date(String(body.prayerTimeIso)).getTime();
  if (name.length < 2 || !mosque || !locality || !Number.isFinite(lat) || !Number.isFinite(lng) || typeof body.salahAnchor !== "string")
    throw new HttpError(400, "Please fill in the name, mosque, locality, location and prayer time");
  const carePlan = body.carePlan as { householdSummary?: string } | undefined;
  if (carePlan && u.role !== "zone_rep") throw new HttpError(403, "Only verified Zone Reps can attach a Sole-Breadwinner Care Plan");
  if (Number.isNaN(when)) throw new HttpError(400, "Enter a valid prayer time");
  if (when < Date.now() - ACTIVE_WINDOW_MINUTES * MIN || when > Date.now() + 14 * DAY) throw new HttpError(400, "Prayer time must be upcoming, within the next two weeks");
  const j: Janazah = { id: uid(), deceasedName: name, mosqueName: mosque, locality, lat, lng, salahAnchor: body.salahAnchor, prayerTime: when, status: "reported", verifiedByLabel: null, attendingCount: 0, confirmationsCount: 0, isDemoPinned: false, createdBy: u.id, createdAt: Date.now() };
  s.janazahs.push(j);
  if (carePlan) {
    const p: Plan = { id: uid(), anonymousCode: nextCode(s, "sole_breadwinner"), kind: "sole_breadwinner", zoneName: u.zoneName ?? locality, trustOrMasjidLabel: u.displayLabel, householdSummary: str(carePlan.householdSummary), linkedJanazahId: j.id, goalAmountInr: 7000, committedAmountInr: 0, createdBy: u.id, createdAt: Date.now() };
    s.plans.push(p);
    SOLE_SLOTS.forEach((x, i) => s.slots.push({ ...x, id: uid(), planId: p.id, slotsClaimed: 0, createdAt: Date.now() + i }));
  }
  return presentJanazah(s, j, u);
}, 201);
on("GET", "/janazahs/:id", (s, { params }) => presentJanazah(s, findJanazah(s, params[0]!), sessionUser(s)));
on("POST", "/janazahs/:id/rsvp", (s, { params }) => {
  const j = findJanazah(s, params[0]!);
  const key = attendeeKey(true)!;
  const existed = s.rsvps.some((r) => r.janazahId === j.id && r.key === key);
  s.rsvps = existed ? s.rsvps.filter((r) => !(r.janazahId === j.id && r.key === key)) : [...s.rsvps, { janazahId: j.id, key }];
  j.attendingCount = s.rsvps.filter((r) => r.janazahId === j.id).length;
  return { attending: !existed, attendingCount: j.attendingCount };
});
on("POST", "/janazahs/:id/confirm", (s, { params }) => {
  const u = requireUser(s);
  const j = findJanazah(s, params[0]!);
  if (j.createdBy === u.id) throw new HttpError(409, "Creators cannot confirm their own Janazah notice");
  if (s.confirmations.some((c) => c.janazahId === j.id && c.userId === u.id)) throw new HttpError(409, "You have already confirmed this notice");
  s.confirmations.push({ janazahId: j.id, userId: u.id });
  j.confirmationsCount = s.confirmations.filter((c) => c.janazahId === j.id).length;
  if (j.status !== "mosque_verified") j.status = j.confirmationsCount >= CONFIRMATIONS_REQUIRED ? "confirmed" : "reported";
  return presentJanazah(s, j, u);
});
on("POST", "/janazahs/:id/verify", (s, { params }) => {
  const u = requireZoneRep(s);
  const j = findJanazah(s, params[0]!);
  j.status = "mosque_verified";
  j.verifiedByLabel = u.displayLabel;
  return presentJanazah(s, j, u);
});

on("GET", "/care-plans", (s, { query }) => {
  const kind = query.get("kind");
  const plans = s.plans.filter((p) => !kind || p.kind === kind).sort((a, b) => (KIND_ORDER[a.kind] ?? 2) - (KIND_ORDER[b.kind] ?? 2) || b.createdAt - a.createdAt);
  return presentPlans(s, plans);
});
on("GET", "/care-plans/summary", (s) => {
  const cities: string[] = [];
  for (const c of [...s.commitments].sort((a, b) => b.createdAt - a.createdAt)) if (c.donorCity && !cities.includes(c.donorCity)) cities.push(c.donorCity);
  return {
    plansCount: s.plans.length, householdsCount: s.plans.filter((p) => p.kind === "sole_breadwinner").length,
    goalAmountInr: s.plans.reduce((n, p) => n + p.goalAmountInr, 0), committedAmountInr: s.plans.reduce((n, p) => n + p.committedAmountInr, 0),
    fullyCoveredCount: s.plans.filter((p) => planStatus(p) === "fully_covered").length, commitmentsCount: s.commitments.length,
    openSlotsCount: s.slots.reduce((n, x) => n + Math.max(x.slotsTotal - x.slotsClaimed, 0), 0), donorCities: cities.slice(0, 30),
  };
});
on("POST", "/care-plans", (s, { body }) => {
  const u = requireZoneRep(s);
  const slots = Array.isArray(body.slots) ? (body.slots as Body[]) : [];
  const goal = int(body.goalAmountInr);
  if (!str(body.kind) || !str(body.zoneName) || str(body.householdSummary).length < 5 || !(goal > 0) || slots.length === 0)
    throw new HttpError(400, "Please complete the plan details and add at least one slot");
  const linked = str(body.linkedJanazahId) || null;
  if (linked) {
    findJanazah(s, linked);
    if (s.plans.some((p) => p.linkedJanazahId === linked)) throw new HttpError(409, "That Janazah already has a care plan");
  }
  const p: Plan = { id: uid(), anonymousCode: nextCode(s, str(body.kind)), kind: str(body.kind), zoneName: str(body.zoneName), trustOrMasjidLabel: u.displayLabel, householdSummary: str(body.householdSummary), linkedJanazahId: linked, goalAmountInr: goal, committedAmountInr: 0, createdBy: u.id, createdAt: Date.now() };
  s.plans.push(p);
  slots.forEach((x, i) => s.slots.push({ id: uid(), planId: p.id, category: str(x.category), title: str(x.title), unitAmountInr: int(x.unitAmountInr), slotsTotal: int(x.slotsTotal), slotsClaimed: 0, cadence: str(x.cadence) || "monthly", createdAt: Date.now() + i }));
  return presentPlans(s, [p])[0];
}, 201);
on("GET", "/care-plans/:id", (s, { params }) => {
  const p = s.plans.find((x) => x.id === params[0]);
  if (!p) throw new HttpError(404, "This care plan was not found");
  return presentPlans(s, [p])[0];
});
on("POST", "/care-plans/:id/commitments", (s, { params, body }) => {
  const u = requireUser(s);
  const plan = s.plans.find((x) => x.id === params[0]);
  if (!plan) throw new HttpError(404, "This care plan was not found");
  let months = int(body.monthsCommitted), count = int(body.slotsCount);
  if (!(months >= 1 && months <= 12) || !(count >= 1)) throw new HttpError(400, "Choose a slot and a duration to commit");
  let cadence = plan.kind === "zakat_ul_fitr" ? "one_time" : "monthly";
  let amount: number, slotTitle: string | null = null;
  const slotId = str(body.slotId) || null;
  if (slotId) {
    const sl = s.slots.find((x) => x.id === slotId);
    if (!sl) throw new HttpError(404, "Care slot not found");
    if (sl.planId !== plan.id) throw new HttpError(409, "Slot does not belong to plan");
    if (sl.slotsClaimed + count > sl.slotsTotal) throw new HttpError(409, "Not enough open slots remaining");
    amount = sl.unitAmountInr * count;
    cadence = sl.cadence === "one_time" ? "one_time" : "monthly";
    slotTitle = sl.title;
  } else {
    amount = int(body.amountInr);
    if (!(amount >= 100)) throw new HttpError(400, "Enter an amount of at least ₹100");
    count = 1;
  }
  if (cadence === "one_time") months = 1;
  const c: Commitment = { id: uid(), planId: plan.id, slotId, donorId: u.id, donorCity: str(body.donorCity) || null, amountInr: amount, monthsCommitted: months, slotsCount: count, createdAt: Date.now() };
  s.commitments.push(c);
  recount(s);
  const totals = calculateCommitmentTotal(amount, 1, months, cadence as "monthly" | "one_time");
  return {
    id: c.id, planId: plan.id, anonymousCode: plan.anonymousCode, slotTitle, perPeriodInr: totals.perPeriodInr, totalInr: totals.totalInr,
    monthsCommitted: months, slotsCount: count, trustOrMasjidLabel: plan.trustOrMasjidLabel,
    coordinationNote: cadence === "one_time" ? `Commitment logged. Coordinate the transfer with ${plan.trustOrMasjidLabel}` : `Commitment logged. Coordinate monthly transfer with ${plan.trustOrMasjidLabel}`,
    createdAtIso: new Date(c.createdAt).toISOString(),
  };
}, 201);
on("GET", "/commitments/feed", (s, { query }) => {
  const planId = query.get("planId");
  const limit = Math.min(Number(query.get("limit") ?? 20) || 20, 100);
  return s.commitments.filter((c) => !planId || c.planId === planId).sort((a, b) => b.createdAt - a.createdAt).slice(0, limit).map((c) => {
    const p = s.plans.find((x) => x.id === c.planId)!;
    return { id: c.id, planId: c.planId, anonymousCode: p.anonymousCode, zoneName: p.zoneName, slotTitle: s.slots.find((x) => x.id === c.slotId)?.title ?? null, donorCity: c.donorCity ?? "Community Donor", amountInr: c.amountInr, monthsCommitted: c.monthsCommitted, slotsCount: c.slotsCount, createdAtIso: new Date(c.createdAt).toISOString() };
  });
});
on("GET", "/commitments/mine", (s) => {
  const u = requireUser(s);
  return s.commitments.filter((c) => c.donorId === u.id).sort((a, b) => b.createdAt - a.createdAt).map((c) => {
    const p = s.plans.find((x) => x.id === c.planId)!;
    return { id: c.id, planId: c.planId, anonymousCode: p.anonymousCode, zoneName: p.zoneName, trustOrMasjidLabel: p.trustOrMasjidLabel, slotTitle: s.slots.find((x) => x.id === c.slotId)?.title ?? null, amountInr: c.amountInr, monthsCommitted: c.monthsCommitted, slotsCount: c.slotsCount, totalInr: c.amountInr * c.monthsCommitted, createdAtIso: new Date(c.createdAt).toISOString() };
  });
});

const CAMPAIGNS = [
  { id: "fallback-zakat", title: "Zakat-verified campaigns", category: "Zakat", zakatVerified: true },
  { id: "fallback-orphans", title: "Widow and orphan support", category: "Family care", zakatVerified: true },
  { id: "fallback-jariyah", title: "Sadaqah Jariyah campaigns", category: "Sadaqah Jariyah", zakatVerified: false },
].map((c) => ({ ...c, organizer: "LaunchGood", url: "https://www.launchgood.com/discover", imageUrl: null, raisedAmount: null, goalAmount: null, currency: "USD" }));
on("GET", "/campaigns", (_s, { query }) => ({
  source: "fallback", sourceLabel: "Curated LaunchGood Zakat & Sadaqah Jariyah campaigns",
  campaigns: query.get("zakatVerified") === "true" ? CAMPAIGNS.filter((c) => c.zakatVerified) : CAMPAIGNS,
}));
on("GET", "/quran/fatihah", () => ({
  source: "fallback", surah: "Al-Fatihah (1)", attribution: "Quran data provided by Quran Foundation.",
  verses: [
    { key: "1:1", arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", en: "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
    { key: "1:2", arabic: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ", en: "[All] praise is [due] to Allah, Lord of the worlds -" },
    { key: "1:3", arabic: "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", en: "The Entirely Merciful, the Especially Merciful," },
    { key: "1:4", arabic: "مَـٰلِكِ يَوْمِ ٱلدِّينِ", en: "Sovereign of the Day of Recompense." },
    { key: "1:5", arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", en: "It is You we worship and You we ask for help." },
    { key: "1:6", arabic: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", en: "Guide us to the straight path -" },
    { key: "1:7", arabic: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّالِّينَ", en: "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray." },
  ],
}));

const presentLog = (s: Store, l: Log) => {
  const p = s.plans.find((x) => x.id === l.planId)!;
  return { id: l.id, planId: l.planId, anonymousCode: p.anonymousCode, zoneName: p.zoneName, monthLabel: l.monthLabel, summary: l.summary, amountDisbursedInr: l.amountDisbursedInr, verifiedByLabel: l.verifiedByLabel, proofPhotoUrl: l.proofPhotoUrl, loggedAtIso: new Date(l.loggedAt).toISOString() };
};
on("GET", "/distribution-logs", (s, { query }) => {
  const zoneName = query.get("zoneName"), planId = query.get("planId");
  return s.logs.filter((l) => (!planId || l.planId === planId) && (!zoneName || s.plans.find((p) => p.id === l.planId)?.zoneName === zoneName))
    .sort((a, b) => b.loggedAt - a.loggedAt).map((l) => presentLog(s, l));
});
on("POST", "/distribution-logs", (s, { body }) => {
  const u = requireZoneRep(s);
  const amount = int(body.amountDisbursedInr);
  if (!str(body.planId) || !str(body.monthLabel) || !str(body.summary) || !(amount > 0))
    throw new HttpError(400, "Choose a plan and enter the month, a summary and the amount delivered");
  if (!s.plans.some((p) => p.id === body.planId)) throw new HttpError(404, "This care plan was not found");
  const l: Log = { id: uid(), planId: str(body.planId), monthLabel: str(body.monthLabel), summary: str(body.summary), amountDisbursedInr: amount, verifiedByLabel: u.displayLabel, proofPhotoUrl: null, loggedBy: u.id, loggedAt: Date.now() };
  s.logs.push(l);
  return presentLog(s, l);
}, 201);
on("GET", "/ledger/summary", (s) => {
  const zones = [...new Set(s.plans.map((p) => p.zoneName))].map((zoneName) => {
    const plans = s.plans.filter((p) => p.zoneName === zoneName);
    const ids = new Set(plans.map((p) => p.id));
    const logs = s.logs.filter((l) => ids.has(l.planId));
    return {
      zoneName, plansCount: plans.length, goalAmountInr: plans.reduce((n, p) => n + p.goalAmountInr, 0), committedAmountInr: plans.reduce((n, p) => n + p.committedAmountInr, 0),
      disbursedInr: logs.reduce((n, l) => n + l.amountDisbursedInr, 0), deliveriesCount: logs.length, commitmentsCount: s.commitments.filter((c) => ids.has(c.planId)).length,
    };
  }).sort((a, b) => b.goalAmountInr - a.goalAmountInr);
  const sum = (k: "disbursedInr" | "deliveriesCount" | "committedAmountInr" | "goalAmountInr") => zones.reduce((n, z) => n + z[k], 0);
  return { totalDisbursedInr: sum("disbursedInr"), deliveriesCount: sum("deliveriesCount"), totalCommittedInr: sum("committedAmountInr"), totalGoalInr: sum("goalAmountInr"), zones };
});
const presentReg = (r: Registration) => ({ id: r.id, orgName: r.orgName, zoneName: r.zoneName, contactName: r.contactName, contactInfo: r.contactInfo, notes: r.notes, createdAtIso: new Date(r.createdAt).toISOString() });
on("GET", "/masjid-registrations", (s) => { requireZoneRep(s); return [...s.registrations].sort((a, b) => b.createdAt - a.createdAt).map(presentReg); });
on("POST", "/masjid-registrations", (s, { body }) => {
  if (!str(body.orgName) || !str(body.zoneName) || !str(body.contactName) || !str(body.contactInfo))
    throw new HttpError(400, "Please fill in the organisation, zone, contact name and contact details");
  const r: Registration = { id: uid(), orgName: str(body.orgName), zoneName: str(body.zoneName), contactName: str(body.contactName), contactInfo: str(body.contactInfo), notes: str(body.notes) || null, createdAt: Date.now() };
  s.registrations.push(r);
  return presentReg(r);
}, 201);

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

async function handle(method: string, path: string, query: URLSearchParams, rawBody: unknown): Promise<Response> {
  const s = load();
  for (const [m, re, h, created] of routes) {
    if (m !== method) continue;
    const match = re.exec(path);
    if (!match) continue;
    let body: Body = {};
    if (typeof rawBody === "string" && rawBody) {
      try { body = JSON.parse(rawBody) as Body; } catch { return json(400, { error: "Invalid JSON body" }); }
    }
    try {
      const data = h(s, { params: match.slice(1).map(decodeURIComponent), query, body });
      save();
      await new Promise((r) => setTimeout(r, 120));
      return json(created ?? 200, data);
    } catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.message });
      console.error(e);
      return json(500, { error: "Something went wrong. Please try again." });
    }
  }
  return json(404, { error: "Not found" });
}

/** Route same-origin /api/* calls to the in-browser backend; everything else goes to the network. */
export function installDemoBackend(): void {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.href);
    const at = url.pathname.indexOf("/api/");
    if (url.origin !== window.location.origin || at === -1) return realFetch(input, init);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const body = init?.body ?? (input instanceof Request && method !== "GET" ? await input.text() : undefined);
    return handle(method, url.pathname.slice(at + 4), url.searchParams, body);
  };
}

/** Wipes this browser's demo data back to the seed. */
export function resetDemoData(): void {
  lsSet(STORE_KEY, null);
  lsSet(SESSION_KEY, null);
  lsSet(ATTENDEE_KEY, null);
  store = null;
}
