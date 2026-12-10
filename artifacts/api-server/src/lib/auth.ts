import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { NextFunction, Request, Response } from "express";
import { and, eq, gt } from "drizzle-orm";
import { db, profilesTable, sessionsTable, usersTable } from "@workspace/db";
import type { UserRole } from "@workspace/domain";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const SESSION_COOKIE = "mahalla_session";
const ATTENDEE_COOKIE = "mahalla_attendee";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const ATTENDEE_TTL_MS = 365 * 24 * 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  displayLabel: string;
  zoneName: string | null;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser | null;
    }
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(expected, actual);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// The preview runs inside a cross-site iframe, so cookies must be
// SameSite=None + Secure there. Cross-site writes are blocked separately by
// the same-origin check in middlewares/sameOrigin.ts.
function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "none" as const,
    path: "/",
    maxAge,
  };
}

export async function startSession(res: Response, userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await db.insert(sessionsTable).values({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });
  res.cookie(SESSION_COOKIE, token, cookieOptions(SESSION_TTL_MS));
}

export async function endSession(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string" && token.length > 0) {
    await db.delete(sessionsTable).where(eq(sessionsTable.tokenHash, hashToken(token)));
  }
  res.clearCookie(SESSION_COOKIE, cookieOptions(0));
}

export async function findSessionUser(userId: string): Promise<SessionUser | null> {
  const [row] = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      role: profilesTable.role,
      displayLabel: profilesTable.displayLabel,
      zoneName: profilesTable.zoneName,
    })
    .from(usersTable)
    .innerJoin(profilesTable, eq(profilesTable.id, usersTable.id))
    .where(eq(usersTable.id, userId));
  if (!row) return null;
  return { ...row, role: row.role === "zone_rep" ? "zone_rep" : "member" };
}

export async function loadSession(req: Request, _res: Response, next: NextFunction): Promise<void> {
  req.user = null;
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string" && token.length > 0) {
    const [session] = await db
      .select({ userId: sessionsTable.userId })
      .from(sessionsTable)
      .where(and(eq(sessionsTable.tokenHash, hashToken(token)), gt(sessionsTable.expiresAt, new Date())));
    if (session) req.user = await findSessionUser(session.userId);
  }
  next();
}

export function requireUser(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: "Please sign in to continue" });
    return;
  }
  next();
}

export function requireZoneRep(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: "Please sign in to continue" });
    return;
  }
  if (req.user.role !== "zone_rep") {
    res.status(403).json({ error: "Only verified Zone Reps can do this" });
    return;
  }
  next();
}

/** Anonymous per-browser key used for RSVPs. Read-only: never creates one. */
export function readAttendeeKey(req: Request): string | null {
  const key = req.cookies?.[ATTENDEE_COOKIE];
  return typeof key === "string" && key.length >= 8 && key.length <= 128 ? key : null;
}

export function ensureAttendeeKey(req: Request, res: Response): string {
  const existing = readAttendeeKey(req);
  if (existing) return existing;
  const key = randomBytes(24).toString("base64url");
  res.cookie(ATTENDEE_COOKIE, key, cookieOptions(ATTENDEE_TTL_MS));
  return key;
}
