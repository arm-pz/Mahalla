/**
 * The sky over the masjid at a given hour. Each phase is two flat fields
 * (sky above the horizon, ground below) with their own ink, and the colour
 * and angle of the light that falls through the jali in the 3D arch.
 * Hour ranges match salahLabel() in format.ts.
 */
export type SkyPhase = "fajr" | "morning" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface Sky {
  phase: SkyPhase;
  name: string;
  sky: string;
  ground: string;
  ink: string;
  muted: string;
  dark: boolean;
  stone: string;
  light: string;
  /** Light elevation in radians: low at dawn and dusk, high at noon. */
  elevation: number;
  /** Light azimuth in radians: negative from the left (east), positive from the right (west). */
  azimuth: number;
  intensity: number;
  shadow: number;
}

const SKIES: Record<SkyPhase, Omit<Sky, "phase">> = {
  fajr: { name: "Fajr", sky: "#22342e", ground: "#18261f", ink: "#eef1ea", muted: "#b8c5bc", dark: true, stone: "#d8cfc0", light: "#f3d6b0", elevation: 0.28, azimuth: -0.9, intensity: 2.2, shadow: 0.55 },
  morning: { name: "Morning", sky: "#e9e5d8", ground: "#dcd5c2", ink: "#141c18", muted: "#4a534e", dark: false, stone: "#efe9dc", light: "#fff4e2", elevation: 0.75, azimuth: -0.55, intensity: 3.0, shadow: 0.32 },
  dhuhr: { name: "Dhuhr", sky: "#ece8dc", ground: "#ddd6c4", ink: "#141c18", muted: "#4a534e", dark: false, stone: "#f2ede2", light: "#fffaf0", elevation: 1.15, azimuth: 0.1, intensity: 3.2, shadow: 0.3 },
  asr: { name: "Asr", sky: "#dcc08a", ground: "#c9a96b", ink: "#1d180e", muted: "#4b3f25", dark: false, stone: "#f0e2c4", light: "#ffd9a0", elevation: 0.55, azimuth: 0.7, intensity: 3.0, shadow: 0.38 },
  maghrib: { name: "Maghrib", sky: "#4b2f22", ground: "#37221a", ink: "#f6ede3", muted: "#d8c3b0", dark: true, stone: "#e8c9a8", light: "#f3a463", elevation: 0.16, azimuth: 1.0, intensity: 2.6, shadow: 0.6 },
  isha: { name: "Isha", sky: "#0f1f19", ground: "#0a1611", ink: "#e9efe9", muted: "#a8b8ae", dark: true, stone: "#b9c4bc", light: "#cfe1ee", elevation: 0.95, azimuth: -0.25, intensity: 1.4, shadow: 0.5 },
};

export function phaseForHour(hour: number): SkyPhase {
  if (hour >= 4 && hour < 7) return "fajr";
  if (hour >= 7 && hour < 12) return "morning";
  if (hour >= 12 && hour < 15) return "dhuhr";
  if (hour >= 15 && hour < 18) return "asr";
  if (hour === 18) return "maghrib";
  return "isha";
}

export function skyAt(date: Date): Sky {
  const phase = phaseForHour(date.getHours());
  return { phase, ...SKIES[phase] };
}

export function skyStyle(s: Sky): React.CSSProperties {
  return {
    "--sky": s.sky,
    "--ground": s.ground,
    "--sky-ink": s.ink,
    "--sky-muted": s.muted,
    "--btn-bg": s.dark ? s.ink : "var(--brand-primary)",
    "--btn-ink": s.dark ? s.sky : "var(--bg-canvas)",
    color: s.ink,
    background: s.sky,
  } as React.CSSProperties;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}
