import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Clock, MapPin, Plus } from "lucide-react";
import {
  useListJanazahs,
  useGetJanazahSummary,
  getListJanazahsQueryKey,
  type Janazah,
  type ListJanazahsWindow,
} from "@workspace/api-client-react";
import { Card, Pill, Button, Segmented, SkeletonCard, ErrorState, EmptyState, Divider } from "@/components/ui-kit";
import { StatusPill, QuorumBar, RsvpButton, PrayerCompleted } from "@/components/janazah-bits";
import { PostJanazahSheet } from "@/components/post-janazah";
import { useRequireAuth } from "@/hooks/use-session";
import { salahLabel, isPrayerCompleted, clockTime, dayLabel, relativeToNow } from "@/lib/format";

function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function JanazahRow({ j, now, index }: { j: Janazah; now: number; index: number }) {
  return (
    <Card className="rise" style={{ animationDelay: `${index * 50}ms` }} accent={j.linkedCarePlanId ? "brass" : undefined} data-testid={`card-janazah-${j.id}`}>
      <Link href={`/janazah/${j.id}`} className="block" data-testid={`link-janazah-${j.id}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="num flex items-baseline gap-2 text-ink">
            <span className="text-[22px] font-semibold leading-none">{clockTime(j.prayerTimeIso)}</span>
            <span className="text-[12px] text-ink-muted">{dayLabel(j.prayerTimeIso)} · {relativeToNow(j.prayerTimeIso, now)}</span>
          </div>
          <StatusPill j={j} />
        </div>
        <h3 className="font-display mt-2 text-[24px] leading-tight text-ink" data-testid={`text-deceased-${j.id}`}>{j.deceasedName}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink-muted">
          <span className="flex items-center gap-1"><MapPin size={14} /> {j.mosqueName}, {j.locality}</span>
          <span className="flex items-center gap-1"><Clock size={14} /> {salahLabel(j)}</span>
        </div>
        {(j.isDemoPinned || j.linkedCarePlanCode) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {j.isDemoPinned && <Pill tone="neutral">Demo Notice</Pill>}
            {j.linkedCarePlanCode && <Pill tone="brass">Care Plan <span className="num">{j.linkedCarePlanCode}</span></Pill>}
          </div>
        )}
      </Link>
      <Divider />
      <QuorumBar count={j.attendingCount} compact />
      <div className="mt-3 grid grid-cols-2 gap-2">
        {isPrayerCompleted(j, now) ? <PrayerCompleted j={j} /> : <RsvpButton j={j} />}
        <Link href={`/janazah/${j.id}`} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line text-[15px] font-semibold text-ink">
          Details & share
        </Link>
      </div>
    </Card>
  );
}

export default function RadarPage() {
  const [win, setWin] = useState<ListJanazahsWindow>("active");
  const [posting, setPosting] = useState(false);
  const requireAuth = useRequireAuth();
  const now = useNow();
  const list = useListJanazahs({ window: win }, { query: { queryKey: getListJanazahsQueryKey({ window: win }), refetchInterval: 60000 } });
  const summary = useGetJanazahSummary();
  const s = summary.data;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-ink">Janazah Radar</h1>
          <p className="mt-1 text-[13px] text-ink-muted" data-testid="text-radar-summary">
            {s ? (
              <>
                <span className="num font-semibold text-ink">{s.activeCount}</span> active · <span className="num font-semibold text-ink">{s.attendingTotal}</span> attending · <span className="num font-semibold text-ink">{s.verifiedCount}</span> verified
              </>
            ) : (
              "Soonest prayer first"
            )}
          </p>
        </div>
        <Button onClick={() => requireAuth(() => setPosting(true))} className="shrink-0 px-3" data-testid="button-post-janazah">
          <Plus size={18} /> Post
        </Button>
      </div>

      <Segmented
        testId="filter-window"
        value={win}
        onChange={setWin}
        options={[
          { value: "active", label: "Active" },
          { value: "past_24h", label: `Past 24h${s ? ` · ${s.pastDayCount}` : ""}` },
          { value: "all", label: "All" },
        ]}
      />

      <div className="mt-4 space-y-3">
        {list.isLoading && [0, 1].map((i) => <SkeletonCard key={i} />)}
        {list.isError && <ErrorState onRetry={() => list.refetch()} />}
        {list.data && list.data.length === 0 && (
          <EmptyState
            title={win === "active" ? "No Janazah announced nearby" : "Nothing in this window"}
            body="When a neighbor passes, post the notice here so the mahalla can gather for the prayer."
          >
            <Button variant="secondary" onClick={() => requireAuth(() => setPosting(true))}>Post a notice</Button>
          </EmptyState>
        )}
        {list.data?.map((j, i) => <JanazahRow key={j.id} j={j} now={now} index={i} />)}
      </div>

      <p className="mt-6 text-center text-[12px] text-ink-muted">
        RSVP is anonymous and needs no account. Confirm a notice only if you know it to be true.
      </p>
      <PostJanazahSheet open={posting} onClose={() => setPosting(false)} />
    </div>
  );
}
