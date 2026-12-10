import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable, usersTable } from "@workspace/db";
import { LoginBody, SignupBody } from "@workspace/api-zod";
import {
  endSession,
  findSessionUser,
  hashPassword,
  startSession,
  verifyPassword,
} from "../lib/auth";

const router: IRouter = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Small in-memory brake on password guessing: 10 failures per 15 minutes per IP + email.
const failures = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

function isBlocked(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = failures.get(key);
  if (!entry || entry.resetAt < now) failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
  if (failures.size > 5000) {
    for (const [k, v] of failures) if (v.resetAt < now) failures.delete(k);
  }
}

router.get("/auth/me", (req, res) => {
  res.json({ user: req.user ?? null });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter your email and password" });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  const key = `${req.ip}|${email}`;
  if (isBlocked(key)) {
    res.status(429).json({ error: "Too many attempts. Please wait a few minutes." });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  const ok = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !ok) {
    recordFailure(key);
    res.status(401).json({ error: "Incorrect email or password" });
    return;
  }
  await startSession(res, user.id);
  res.json({ user: await findSessionUser(user.id) });
});

router.post("/auth/signup", async (req, res): Promise<void> => {
  const parsed = SignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email and a password of at least 8 characters" });
    return;
  }
  const email = parsed.data.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 200 || parsed.data.password.length > 200) {
    res.status(400).json({ error: "Enter a valid email address" });
    return;
  }
  const displayLabel = parsed.data.displayLabel?.trim() || "Community Member";
  const passwordHash = await hashPassword(parsed.data.password);

  // New accounts are always members. Zone Rep is granted out of band only.
  const userId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(usersTable)
      .values({ email, passwordHash })
      .onConflictDoNothing({ target: usersTable.email })
      .returning({ id: usersTable.id });
    if (!created) return null;
    await tx.insert(profilesTable).values({ id: created.id, role: "member", displayLabel });
    return created.id;
  });
  if (!userId) {
    res.status(409).json({ error: "That email is already registered. Try signing in." });
    return;
  }
  await startSession(res, userId);
  res.status(201).json({ user: await findSessionUser(userId) });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  await endSession(req, res);
  res.json({ user: null });
});

export default router;
