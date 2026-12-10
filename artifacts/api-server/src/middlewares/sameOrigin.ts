import type { NextFunction, Request, Response } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF guard. Session cookies are SameSite=None (the preview is a cross-site
 * iframe), so every state-changing request must come from the app's own
 * origin. Browsers always send Origin on cross-site writes.
 */
export function sameOriginWrites(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }
  const origin = req.get("origin");
  if (!origin) {
    next();
    return;
  }
  const allowedHosts = new Set<string>();
  const forwarded = req.get("x-forwarded-host");
  if (forwarded) for (const h of forwarded.split(",")) allowedHosts.add(h.trim().toLowerCase());
  const host = req.get("host");
  if (host) allowedHosts.add(host.toLowerCase());
  for (const d of (process.env["REPLIT_DOMAINS"] ?? "").split(",")) {
    if (d.trim()) allowedHosts.add(d.trim().toLowerCase());
  }
  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    originHost = null;
  }
  if (!originHost || !allowedHosts.has(originHost)) {
    res.status(403).json({ error: "Cross-site request blocked" });
    return;
  }
  next();
}
