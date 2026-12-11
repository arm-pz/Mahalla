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

export function QuorumBar({ count, compact }: { count: number; compact?: boolean }) {
  const q = computeQuorumProgress(count);
  const label = q.reached100
    ? "100 Sunnah quorum reached"
    : q.reached40
      ? `40 reached · ${q.remaining} more for 100`
      : `${q.remaining} more for the first 40`;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[13px] text-ink">
          <Users size={14} className="text-emerald" />
          <span className="num font-semibold">{q.attendingCount}</span> attending
        </span>
        <span className={cn("text-[12px]", q.reached40 ? "font-semibold text-ok" : "text-ink-muted")}>{label}</span>
      </div>
      <div className={cn("relative w-full overflow-hidden rounded-full bg-canvas border border-line", compact ? "h-2" : "h-2.5")}>
        <div
          className="h-full origin-left rounded-full bg-emerald transition-transform duration-700 ease-out"
          style={{ transform: `scaleX(${q.ratio})` }}
        />
      </div>
      {!compact && (
        <div className="num mt-1 flex justify-between text-[11px] text-ink-muted">
          <span>0</span>
          <span>{q.target}</span>
        </div>
      )}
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
      variant={j.viewerIsAttending ? "secondary" : "primary"}
      className={className}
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
          <BadgeCheck size={17} className="text-emerald" /> I will attend
        </>
      ) : (
        "I will attend"
      )}
    </Button>
  );
}
