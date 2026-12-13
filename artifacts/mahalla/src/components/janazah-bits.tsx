import { useLayoutEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, CircleDashed, HandHeart, Users } from "lucide-react";
import {
  useToggleJanazahRsvp,
  getListJanazahsQueryKey,
  getGetJanazahQueryKey,
  getGetJanazahSummaryQueryKey,
  type Janazah,
} from "@workspace/api-client-react";
import { computeQuorumProgress } from "@workspace/domain";
import { Pill, Button } from "@/components/ui-kit";
import { cn } from "@/lib/format";

export function StatusPill({ j }: { j: Janazah }) {
  if (j.status === "mosque_verified")
    return (
      <Pill tone="ok" data-testid={`status-janazah-${j.id}`}>
        <BadgeCheck size={13} /> Mosque verified
      </Pill>
    );
  if (j.status === "confirmed")
    return (
      <Pill tone="ok" data-testid={`status-janazah-${j.id}`}>
        <BadgeCheck size={13} /> Confirmed · <span className="num">{j.confirmationsCount}</span>
      </Pill>
    );
  return (
    <Pill tone="warn" data-testid={`status-janazah-${j.id}`}>
      <CircleDashed size={13} /> Reported · <span className="num">{j.confirmationsCount}/2</span>
    </Pill>
  );
}

const PER_ROW = 20;

/** Order in which places in a saff are taken: the row behind the imam first, from its middle outward. */
function saffOrder(rows: number): number[] {
  const order: number[] = [];
  for (let r = 0; r < rows; r++) {
    const mid = (PER_ROW - 1) / 2;
    const cols = Array.from({ length: PER_ROW }, (_, c) => c).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
    for (const c of cols) order.push(r * PER_ROW + c);
  }
  return order;
}

/**
 * The quorum as the congregation itself: rows (saffs) of standing figures that
 * fill from the middle of the front row outward, as people join behind the imam.
 * Compact shows the first 40; the full view shows all 100 with the 40 line marked.
 */
export function QuorumBar({ count, compact }: { count: number; compact?: boolean }) {
  const q = computeQuorumProgress(count);
  const rows = compact ? 2 : 5;
  const slots = rows * PER_ROW;
  const filled = Math.min(q.attendingCount, slots);
  const order = useMemo(() => saffOrder(rows), [rows]);
  const rank = useMemo(() => {
    const m = new Array<number>(slots);
    order.forEach((slot, i) => (m[slot] = i));
    return m;
  }, [order, slots]);
  const svgRef = useRef<SVGSVGElement>(null);
  const prev = useRef<number | null>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const from = prev.current ?? 0;
    prev.current = filled;
    if (filled <= from || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const targets = order.slice(from, filled).map((slot) => svg.querySelector(`[data-slot="${slot}"]`)).filter(Boolean);
    const tw = gsap.fromTo(
      targets,
      { opacity: 0, y: 3 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: from === 0 ? Math.min(0.025, 1.1 / Math.max(1, filled)) : 0.06, clearProps: "opacity,transform" },
    );
    return () => {
      tw.progress(1).kill();
    };
  }, [filled, order]);

  const label = q.reached100
    ? "100 Sunnah quorum reached"
    : q.reached40
      ? `40 reached · ${q.remaining} more for 100`
      : `${q.remaining} more for the first 40`;
  const W = 10; // cell width in svg units
  const H = compact ? 13 : 14;
  const gap40 = compact ? 0 : 6; // extra space after the second row marks the 40 line
  const height = rows * H + gap40 + 2;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[13px] text-ink">
          <Users size={14} className="text-emerald" />
          <span className="num font-semibold">{q.attendingCount}</span> attending
        </span>
        <span className={cn("text-[12px]", q.reached40 ? "font-semibold text-ok" : "text-ink-muted")}>{label}</span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${PER_ROW * W} ${height}`}
        className="block w-full"
        role="img"
        aria-label={`${q.attendingCount} of ${q.target} places in the rows filled`}
        data-testid="saff-rows"
      >
        {!compact && <line x1="0" x2={PER_ROW * W} y1={2 * H + gap40 / 2 + 1} y2={2 * H + gap40 / 2 + 1} stroke="var(--accent-brass)" strokeWidth="0.6" strokeDasharray="2 2" />}
        {Array.from({ length: slots }, (_, slot) => {
          const r = Math.floor(slot / PER_ROW);
          const c = slot % PER_ROW;
          const x = c * W + W / 2;
          const y = r * H + (r >= 2 ? gap40 : 0) + 1;
          const on = rank[slot] < filled;
          return (
            <g key={slot} data-slot={slot} fill={on ? "var(--brand-primary)" : "var(--border-subtle)"}>
              <circle cx={x} cy={y + 2.2} r={2} />
              <path d={`M${x - 3} ${y + H - 2.5}v-4.2a3 3 0 0 1 6 0v4.2z`} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Shown instead of the RSVP button once the prayer is over. */
export function PrayerCompleted({ j, className }: { j: Janazah; className?: string }) {
  return (
    <p
      className={cn("flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-canvas px-2 text-center text-[14px] text-ink-muted", className)}
      data-testid={`text-prayer-completed-${j.id}`}
    >
      <HandHeart size={16} className="shrink-0" /> Prayer completed · Make Du'a
    </p>
  );
}

export function RsvpButton({ j, className }: { j: Janazah; className?: string }) {
  const qc = useQueryClient();
  const rsvp = useToggleJanazahRsvp({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListJanazahsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetJanazahQueryKey(j.id) });
        qc.invalidateQueries({ queryKey: getGetJanazahSummaryQueryKey() });
      },
    },
  });
  return (
    <Button
      variant={j.viewerIsAttending ? "done" : "primary"}
      className={className}
      title={j.viewerIsAttending ? "Tap to cancel" : undefined}
      disabled={rsvp.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        rsvp.mutate({ id: j.id });
      }}
      aria-pressed={j.viewerIsAttending}
      data-testid={`button-rsvp-${j.id}`}
    >
      {j.viewerIsAttending ? (
        <>
          <BadgeCheck size={18} className="text-emerald" /> You're attending
        </>
      ) : (
        "I will attend"
      )}
    </Button>
  );
}
