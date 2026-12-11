import type { SalahAnchor } from "@workspace/api-client-react";

const inrFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function inr(n: number | null | undefined): string {
  return `₹${inrFmt.format(Math.round(n ?? 0))}`;
}

export const SALAH_LABEL: Record<SalahAnchor, string> = {
  after_fajr: "After Fajr",
  after_dhuhr: "After Dhuhr",
  after_asr: "After Asr",
  after_maghrib: "After Maghrib",
  after_isha: "After Isha",
  fixed_time: "Fixed time",
};

/**
 * Salah label for a notice. Seeded demo notices (pinned, or named "(demo)")
 * are re-timed relative to now, so their stored anchor can drift from the
 * clock time; derive it from the local hour instead so the two always match.
 * Anchors that people choose when posting are shown as given.
 */
export function salahLabel(j: { salahAnchor: SalahAnchor; prayerTimeIso: string; isDemoPinned: boolean; deceasedName: string }): string {
  if (!j.isDemoPinned && !/\(demo\)$/.test(j.deceasedName)) return SALAH_LABEL[j.salahAnchor];
  const h = new Date(j.prayerTimeIso).getHours();
  if (h >= 5 && h < 12) return "Morning, after Fajr";
  if (h >= 12 && h < 15) return SALAH_LABEL.after_dhuhr;
  if (h >= 15 && h < 18) return SALAH_LABEL.after_asr;
  if (h === 18) return SALAH_LABEL.after_maghrib;
  return SALAH_LABEL.after_isha;
}

/** Past 24h: the prayer finished more than two hours ago (pinned demo notices never are). */
export function isPrayerCompleted(j: { window?: string; prayerTimeIso: string; isDemoPinned: boolean }, now = Date.now()): boolean {
  if (j.isDemoPinned) return false;
  return j.window === "past_24h" || new Date(j.prayerTimeIso).getTime() < now - 2 * 60 * 60 * 1000;
}

export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, now)) return "Today";
  const t = new Date(now); t.setDate(now.getDate() + 1);
  if (same(d, t)) return "Tomorrow";
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (same(d, y)) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function relativeToNow(iso: string, nowMs: number = Date.now()): string {
  const diffMin = Math.round((Date.parse(iso) - nowMs) / 60000);
  const abs = Math.abs(diffMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const span = h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
  if (abs < 1) return "now";
  return diffMin > 0 ? `in ${span}` : `${span} ago`;
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function errorText(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err && typeof err === "object") {
    const data = (err as { data?: unknown }).data;
    if (data && typeof data === "object" && typeof (data as { error?: unknown }).error === "string") {
      return (data as { error: string }).error;
    }
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.length < 160) return msg;
  }
  return fallback;
}

export function mapsDirections(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function absoluteUrl(path: string): string {
  if (import.meta.env.VITE_HASH_ROUTING === "1") return `${window.location.origin}${window.location.pathname}#${path}`;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${window.location.origin}${base}${path}`;
}

export function cn(...c: Array<string | false | null | undefined>): string {
  return c.filter(Boolean).join(" ");
}
