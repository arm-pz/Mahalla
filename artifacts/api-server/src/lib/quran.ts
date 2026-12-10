import { logger } from "./logger";

export interface FatihahPayload {
  source: "live" | "fallback";
  surah: string;
  attribution: string;
  verses: { key: string; arabic: string; en: string }[];
}

const ATTRIBUTION = "Quran data provided by Quran Foundation.";

// Verified Uthmani Arabic + Sahih International fixture, copied exactly from
// docs/spec/implementation.md. Never edit or regenerate this text.
export const FATIHAH_FALLBACK: FatihahPayload = {
  source: "fallback",
  surah: "Al-Fatihah (1)",
  attribution: ATTRIBUTION,
  verses: [
    { key: "1:1", arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", en: "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
    { key: "1:2", arabic: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ", en: "[All] praise is [due] to Allah, Lord of the worlds -" },
    { key: "1:3", arabic: "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", en: "The Entirely Merciful, the Especially Merciful," },
    { key: "1:4", arabic: "مَـٰلِكِ يَوْمِ ٱلدِّينِ", en: "Sovereign of the Day of Recompense." },
    { key: "1:5", arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", en: "It is You we worship and You we ask for help." },
    { key: "1:6", arabic: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", en: "Guide us to the straight path -" },
    { key: "1:7", arabic: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّالِّينَ", en: "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray." },
  ],
};

// Quran Foundation pre-live environment (Surah 1 works there before go-live).
const TOKEN_URL = process.env["QF_TOKEN_URL"] ?? "https://prelive-oauth2.quran.foundation/oauth2/token";
const API_BASE = process.env["QF_API_BASE_URL"] ?? "https://apis-prelive.quran.foundation/content/api/v4";
const SAHIH_INTERNATIONAL_ID = 20;
const LIVE_CACHE_MS = 6 * 60 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 5 * 60 * 1000;

let token: { value: string; expiresAt: number } | null = null;
let cached: { payload: FatihahPayload; expiresAt: number } | null = null;
let retryAt = 0;

async function getToken(clientId: string, clientSecret: string): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials&scope=content",
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`Quran Foundation token request failed: ${res.status}`);
  const body = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error("Quran Foundation token response had no access_token");
  token = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000 };
  return token.value;
}

function stripMarkup(text: string): string {
  return text
    .replace(/<sup[^>]*>.*?<\/sup>/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

async function fetchLive(clientId: string, clientSecret: string): Promise<FatihahPayload> {
  const accessToken = await getToken(clientId, clientSecret);
  const url = `${API_BASE}/verses/by_chapter/1?fields=text_uthmani&translations=${SAHIH_INTERNATIONAL_ID}&per_page=7`;
  const res = await fetch(url, {
    headers: { "x-auth-token": accessToken, "x-client-id": clientId },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`Quran Foundation verses request failed: ${res.status}`);
  const body = (await res.json()) as {
    verses?: { verse_key?: string; text_uthmani?: string; translations?: { text?: string }[] }[];
  };
  const verses = (body.verses ?? []).map((v) => ({
    key: v.verse_key ?? "",
    arabic: (v.text_uthmani ?? "").trim(),
    en: stripMarkup(v.translations?.[0]?.text ?? ""),
  }));
  // Anything short of all seven complete verses is rejected in favour of the verified fixture.
  if (verses.length !== 7 || verses.some((v, i) => v.key !== `1:${i + 1}` || !v.arabic || !v.en)) {
    throw new Error("Quran Foundation response was incomplete");
  }
  return { source: "live", surah: "Al-Fatihah (1)", attribution: ATTRIBUTION, verses };
}

export async function getFatihah(): Promise<FatihahPayload> {
  const clientId = process.env["QF_CLIENT_ID"];
  const clientSecret = process.env["QF_CLIENT_SECRET"];
  if (!clientId || !clientSecret) return FATIHAH_FALLBACK;
  if (cached && cached.expiresAt > Date.now()) return cached.payload;
  if (retryAt > Date.now()) return FATIHAH_FALLBACK;
  try {
    const payload = await fetchLive(clientId, clientSecret);
    cached = { payload, expiresAt: Date.now() + LIVE_CACHE_MS };
    return payload;
  } catch (err) {
    retryAt = Date.now() + RETRY_AFTER_FAILURE_MS;
    logger.warn({ err }, "Quran Foundation unavailable, serving verified fallback");
    return FATIHAH_FALLBACK;
  }
}
