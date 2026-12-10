import { logger } from "./logger";

export interface Campaign {
  id: string;
  title: string;
  organizer: string;
  url: string;
  imageUrl: string | null;
  raisedAmount: number | null;
  goalAmount: number | null;
  currency: string;
  zakatVerified: boolean;
  category: string;
}

export interface CampaignsPayload {
  source: "live" | "fallback";
  sourceLabel: string;
  campaigns: Campaign[];
}

// Labeled fallback. These are links into LaunchGood, not real campaign records,
// so they carry no raised or goal figures.
const FALLBACK_CAMPAIGNS: Campaign[] = [
  {
    id: "fallback-zakat",
    title: "Zakat-verified campaigns",
    organizer: "LaunchGood",
    url: "https://www.launchgood.com/discover",
    imageUrl: null,
    raisedAmount: null,
    goalAmount: null,
    currency: "USD",
    zakatVerified: true,
    category: "Zakat",
  },
  {
    id: "fallback-orphans",
    title: "Widow and orphan support",
    organizer: "LaunchGood",
    url: "https://www.launchgood.com/discover",
    imageUrl: null,
    raisedAmount: null,
    goalAmount: null,
    currency: "USD",
    zakatVerified: true,
    category: "Family care",
  },
  {
    id: "fallback-jariyah",
    title: "Sadaqah Jariyah campaigns",
    organizer: "LaunchGood",
    url: "https://www.launchgood.com/discover",
    imageUrl: null,
    raisedAmount: null,
    goalAmount: null,
    currency: "USD",
    zakatVerified: false,
    category: "Sadaqah Jariyah",
  },
];

const FALLBACK_LABEL = "Sample links. Live LaunchGood campaigns are not connected yet.";
const TOKEN_CACHE_MS = 14 * 60 * 1000;
const CAMPAIGN_CACHE_MS = 5 * 60 * 1000;

let token: { value: string; expiresAt: number } | null = null;
const campaignCache = new Map<string, { payload: CampaignsPayload; expiresAt: number }>();

function fallback(zakatVerified: boolean | undefined): CampaignsPayload {
  return {
    source: "fallback",
    sourceLabel: FALLBACK_LABEL,
    campaigns: zakatVerified ? FALLBACK_CAMPAIGNS.filter((c) => c.zakatVerified) : FALLBACK_CAMPAIGNS,
  };
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function num(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function httpsUrl(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function mapCampaign(raw: unknown, index: number): Campaign | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const title = str(r["title"]) ?? str(r["name"]);
  const url = httpsUrl(r["url"]) ?? httpsUrl(r["link"]) ?? httpsUrl(r["campaignUrl"]);
  if (!title || !url) return null;
  return {
    id: String(r["id"] ?? r["slug"] ?? index),
    title,
    organizer: str(r["organizer"]) ?? str(r["organizerName"]) ?? str(r["creator"]) ?? "LaunchGood",
    url,
    imageUrl: httpsUrl(r["imageUrl"]) ?? httpsUrl(r["image"]),
    raisedAmount: num(r["raisedAmount"]) ?? num(r["raised"]),
    goalAmount: num(r["goalAmount"]) ?? num(r["goal"]),
    currency: str(r["currency"]) ?? "USD",
    zakatVerified: r["zakatVerified"] === true || r["zakat_verified"] === true,
    category: str(r["category"]) ?? "Sadaqah Jariyah",
  };
}

async function getToken(tokenUrl: string, clientId: string, clientSecret: string): Promise<string> {
  if (token && token.expiresAt > Date.now()) return token.value;
  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, grant_type: "client_credentials" }),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`LaunchGood token request failed: ${res.status}`);
  const body = (await res.json()) as Record<string, unknown>;
  const value = str(body["access_token"]) ?? str(body["token"]);
  if (!value) throw new Error("LaunchGood token response had no token");
  token = { value, expiresAt: Date.now() + TOKEN_CACHE_MS };
  return value;
}

/**
 * LaunchGood campaigns, server-side only. The live call runs when
 * LAUNCHGOOD_API_URL (campaign list endpoint) is set, with either
 * LAUNCHGOOD_API_KEY or LAUNCHGOOD_TOKEN_URL + LAUNCHGOOD_CLIENT_ID +
 * LAUNCHGOOD_CLIENT_SECRET (token cached for 14 minutes). Any failure or an
 * unconfigured environment serves the labeled fallback.
 */
export async function getCampaigns(zakatVerified: boolean | undefined): Promise<CampaignsPayload> {
  const apiUrl = process.env["LAUNCHGOOD_API_URL"];
  if (!apiUrl) return fallback(zakatVerified);

  const cacheKey = zakatVerified ? "zakat" : "all";
  const hit = campaignCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) return hit.payload;

  try {
    const apiKey = process.env["LAUNCHGOOD_API_KEY"];
    const tokenUrl = process.env["LAUNCHGOOD_TOKEN_URL"];
    const clientId = process.env["LAUNCHGOOD_CLIENT_ID"];
    const clientSecret = process.env["LAUNCHGOOD_CLIENT_SECRET"];
    const bearer =
      apiKey ?? (tokenUrl && clientId && clientSecret ? await getToken(tokenUrl, clientId, clientSecret) : null);
    if (!bearer) return fallback(zakatVerified);

    const url = new URL(apiUrl);
    if (zakatVerified) url.searchParams.set("zakatVerified", "true");
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${bearer}`, Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`LaunchGood campaigns request failed: ${res.status}`);
    const body = (await res.json()) as unknown;
    const list = Array.isArray(body)
      ? body
      : body && typeof body === "object"
        ? ((body as Record<string, unknown>)["campaigns"] ?? (body as Record<string, unknown>)["data"])
        : null;
    if (!Array.isArray(list)) throw new Error("LaunchGood response had no campaign list");
    const campaigns = list
      .map(mapCampaign)
      .filter((c): c is Campaign => c !== null)
      .filter((c) => !zakatVerified || c.zakatVerified)
      .slice(0, 12);
    if (campaigns.length === 0) throw new Error("LaunchGood returned no usable campaigns");
    const payload: CampaignsPayload = { source: "live", sourceLabel: "Live from LaunchGood", campaigns };
    campaignCache.set(cacheKey, { payload, expiresAt: Date.now() + CAMPAIGN_CACHE_MS });
    return payload;
  } catch (err) {
    logger.warn({ err }, "LaunchGood unavailable, serving labeled fallback");
    return fallback(zakatVerified);
  }
}
