import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ExternalLink, Lock, Plus } from "lucide-react";
import {
  useListCarePlans,
  useGetCareSummary,
  useListPublicCommitmentFeed,
  useListMyCommitments,
  useListCampaigns,
  getListCarePlansQueryKey,
  getListPublicCommitmentFeedQueryKey,
  getListMyCommitmentsQueryKey,
  getListCampaignsQueryKey,
  type CarePlan,
  type CarePlanKind,
  type CareSlot,
} from "@workspace/api-client-react";
import { calculateFitrTotal, FITR_PRESETS, computeSlotRemaining } from "@workspace/domain";
import { Card, Pill, Button, Segmented, SectionTitle, SkeletonCard, ErrorState, EmptyState, Divider, Field, TextInput, Skeleton } from "@/components/ui-kit";
import { CommitSheet } from "@/components/commit-sheet";
import { CreatePlanSheet } from "@/components/create-plan-sheet";
import { useRequireAuth, useSession } from "@/hooks/use-session";
import { inr, relativeToNow, shortDate, cn } from "@/lib/format";

const KIND_LABEL: Record<CarePlanKind, string> = {
  sole_breadwinner: "Sole-Breadwinner Household",
  collective_zone_fund: "Collective Zone Fund",
  zakat_ul_fitr: "Zakat-ul-Fitr",
};

function PlanStatus({ p }: { p: CarePlan }) {
  if (p.status === "fully_covered") return <Pill tone="ok">Fully covered</Pill>;
  if (p.status === "partially_covered") return <Pill tone="warn">Partially covered</Pill>;
  return <Pill tone="warn">Open need</Pill>;
}

function PlanCard({ p, highlight, onClaim }: { p: CarePlan; highlight: boolean; onClaim: (s: CareSlot) => void }) {
  const ratio = Math.min(1, p.committedAmountInr / Math.max(1, p.goalAmountInr));
  return (
    <Card
      id={`plan-${p.id}`}
      accent={p.kind === "sole_breadwinner" ? "brass" : undefined}
      className={cn("rise", highlight && "border-emerald")}
      data-testid={`card-plan-${p.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="num text-[17px] font-semibold text-ink">{p.anonymousCode}</div>
          <div className={cn("text-[11px] font-semibold uppercase tracking-[0.12em]", p.kind === "sole_breadwinner" ? "text-warn" : "text-ink-muted")}>{KIND_LABEL[p.kind]}</div>
        </div>
        <PlanStatus p={p} />
      </div>
      <p className="mt-2 text-[15px] text-ink">{p.householdSummary}</p>
      <p className="mt-0.5 text-[13px] text-ink-muted">Vouched by {p.trustOrMasjidLabel} · {p.zoneName}</p>
      {p.linkedJanazahId && (
        <Link href={`/janazah/${p.linkedJanazahId}`} className="mt-1 inline-flex min-h-11 items-center text-[13px] font-semibold text-emerald">View Janazah notice</Link>
      )}
      <div className="mt-3 h-2 overflow-hidden rounded-full border border-line bg-canvas">
        <div className="h-full origin-left bg-emerald transition-transform duration-700" style={{ transform: `scaleX(${ratio})` }} />
      </div>
      <p className="num mt-1 text-[12px] text-ink-muted">
        {inr(p.committedAmountInr)} of {inr(p.goalAmountInr)}{p.kind === "zakat_ul_fitr" ? " total" : " / month"}
      </p>
      <Divider />
      <ul className="divide-y divide-line">
        {p.slots.map((s) => {
          const left = computeSlotRemaining(s.slotsTotal, s.slotsClaimed);
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2.5" data-testid={`row-slot-${s.id}`}>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold text-ink">{s.title}</div>
                <div className="num text-[13px] text-ink-muted">
                  <span className="font-semibold text-ink">{inr(s.unitAmountInr)}</span>{s.cadence === "monthly" ? "/mo" : " once"} · {left}/{s.slotsTotal} left
                </div>
              </div>
              <Button variant={left > 0 ? "primary" : "secondary"} disabled={left < 1} onClick={() => onClaim(s)} className="shrink-0 px-4" data-testid={`button-claim-${s.id}`}>
                {left > 0 ? "Claim" : "Filled"}
              </Button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function FitrCalculator() {
  const [size, setSize] = useState(4);
  const [preset, setPreset] = useState<string>("rice");
  const [custom, setCustom] = useState("150");
  const rate = preset === "custom" ? Number(custom) || 1 : FITR_PRESETS.find((p) => p.id === preset)?.ratePerPersonInr ?? 120;
  const total = calculateFitrTotal(size, rate);
  return (
    <Card data-testid="card-fitr">
      <Field label="Family members">
        <div className="flex items-center gap-3">
          <input type="range" min={1} max={20} value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-11 flex-1 accent-[var(--brand-primary)]" data-testid="input-family-size" aria-label="Family size" />
          <span className="num w-8 text-right text-[22px] font-semibold text-ink" data-testid="text-family-size">{size}</span>
        </div>
      </Field>
      <div className="mt-3">
        <Field label="Staple rate per person">
          <Segmented
            testId="option-staple"
            value={preset}
            onChange={setPreset}
            options={[...FITR_PRESETS.map((p) => ({ value: p.id as string, label: `${p.label} ₹${p.ratePerPersonInr}` })), { value: "custom", label: "Custom" }]}
          />
        </Field>
      </div>
      {preset === "custom" && (
        <div className="mt-3">
          <Field label="Custom rate (₹ per person)">
            <TextInput inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} className="num" data-testid="input-custom-rate" />
          </Field>
        </div>
      )}
      <Divider brass />
      <div className="flex items-baseline justify-between">
        <span className="num text-[13px] text-ink-muted">{size} × {inr(rate)}</span>
        <span className="num text-[28px] font-semibold text-ink" data-testid="text-fitr-total">{inr(total)}</span>
      </div>
      <p className="mt-2 text-[12px] text-ink-muted">Rates are indicative (about 2.5 kg of staple per person). Verify the current rate with your local masjid or scholar before giving.</p>
    </Card>
  );
}

function Campaigns() {
  const [zakatOnly, setZakatOnly] = useState(true);
  const params = { zakatVerified: zakatOnly };
  const q = useListCampaigns(params, { query: { queryKey: getListCampaignsQueryKey(params) } });
  return (
    <>
      <SectionTitle eyebrow="LaunchGood" title="Online campaigns" />
      <Segmented testId="filter-zakat" value={zakatOnly ? "z" : "a"} onChange={(v) => setZakatOnly(v === "z")} options={[{ value: "z", label: "Zakat-verified" }, { value: "a", label: "All" }]} />
      <div className="mt-3">
        {q.isLoading && <SkeletonCard />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {q.data && (
          <Card>
            {q.data.source === "fallback" && <Pill tone="brass" className="mb-2" data-testid="text-campaign-source">{q.data.sourceLabel}</Pill>}
            {q.data.campaigns.length === 0 ? (
              <p className="py-4 text-center text-[14px] text-ink-muted">No campaigns match this filter.</p>
            ) : (
              <ul className="divide-y divide-line">
                {q.data.campaigns.map((c) => {
                  const r = c.raisedAmount != null && c.goalAmount ? Math.min(1, c.raisedAmount / c.goalAmount) : null;
                  return (
                    <li key={c.id} className="py-3">
                      <a href={c.url} target="_blank" rel="noreferrer" className="block" data-testid={`link-campaign-${c.id}`}>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[15px] font-semibold text-ink">{c.title}</span>
                          <ExternalLink size={15} className="mt-1 shrink-0 text-ink-muted" />
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-muted">
                          {c.organizer} · {c.category}
                          {c.zakatVerified && <Pill tone="ok">Zakat verified</Pill>}
                        </div>
                        {r != null && (
                          <>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas border border-line">
                              <div className="h-full origin-left bg-emerald" style={{ transform: `scaleX(${r})` }} />
                            </div>
                            <div className="num mt-1 text-[12px] text-ink-muted">
                              {c.currency} {c.raisedAmount?.toLocaleString("en-IN")} of {c.goalAmount?.toLocaleString("en-IN")}
                            </div>
                          </>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        )}
      </div>
    </>
  );
}

function Feed() {
  const params = { limit: 12 };
  const q = useListPublicCommitmentFeed(params, { query: { queryKey: getListPublicCommitmentFeedQueryKey(params) } });
  return (
    <>
      <SectionTitle eyebrow="Borderless" title="Recent commitments" />
      {q.isLoading && <Skeleton className="h-40 w-full rounded-2xl" />}
      {q.isError && <ErrorState onRetry={() => q.refetch()} />}
      {q.data && q.data.length === 0 && <EmptyState title="No commitments yet" body="The first pledge to a zone appears here, with only a city and an amount." />}
      {q.data && q.data.length > 0 && (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {q.data.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5" data-testid={`row-feed-${c.id}`}>
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-ink">{c.donorCity}</div>
                  <div className="truncate text-[12px] text-ink-muted">
                    <span className="num">{c.anonymousCode}</span> · {c.slotTitle ?? "Open pledge"} · {relativeToNow(c.createdAtIso)}
                  </div>
                </div>
                <div className="num shrink-0 text-right text-[14px] font-semibold text-ink">
                  {inr(c.amountInr)}
                  {c.monthsCommitted > 1 && <div className="text-[11px] font-normal text-ink-muted">× {c.monthsCommitted} mo</div>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function MyCommitments() {
  const { user } = useSession();
  const requireAuth = useRequireAuth();
  const q = useListMyCommitments({ query: { enabled: !!user, queryKey: getListMyCommitmentsQueryKey() } });
  return (
    <>
      <SectionTitle eyebrow="Yours" title="My commitments" />
      {!user ? (
        <EmptyState title="Sign in to see your pledges" body="Your commitments are private to you. Others only see a city and an amount.">
          <Button variant="secondary" onClick={() => requireAuth(() => undefined)} data-testid="button-signin-commitments">Sign in</Button>
        </EmptyState>
      ) : q.isLoading ? (
        <Skeleton className="h-28 w-full rounded-2xl" />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : !q.data?.length ? (
        <EmptyState title="No commitments yet" body="Claim a slot above. Even ₹100 a month, kept for a year, matters." />
      ) : (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {q.data.map((c) => (
              <li key={c.id} className="py-3" data-testid={`row-my-commitment-${c.id}`}>
                <div className="flex justify-between gap-3">
                  <span className="num font-semibold text-ink">{c.anonymousCode}</span>
                  <span className="num font-semibold text-ink">{inr(c.totalInr)}</span>
                </div>
                <div className="text-[13px] text-ink-muted">
                  {c.slotTitle ?? "Open pledge"} · <span className="num">{inr(c.amountInr)}</span> × {c.monthsCommitted} mo · {c.trustOrMasjidLabel}
                </div>
                <div className="text-[12px] text-ink-muted">{shortDate(c.createdAtIso)}</div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

type KindFilter = "all" | CarePlanKind;

export default function CarePage() {
  const { isZoneRep } = useSession();
  const requireAuth = useRequireAuth();
  const [kind, setKind] = useState<KindFilter>("all");
  const [claim, setClaim] = useState<{ plan: CarePlan; slot: CareSlot } | null>(null);
  const [creating, setCreating] = useState(false);
  const params = kind === "all" ? undefined : { kind };
  const plans = useListCarePlans(params, { query: { queryKey: getListCarePlansQueryKey(params) } });
  const summary = useGetCareSummary();
  const focusId = useMemo(() => new URLSearchParams(window.location.search).get("plan"), []);

  useEffect(() => {
    if (focusId && plans.data) document.getElementById(`plan-${focusId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focusId, plans.data]);

  const s = summary.data;
  return (
    <div>
      <h1 className="font-display text-[28px] leading-none text-ink">Care & Fitr</h1>
      <p className="mt-1 text-[13px] text-ink-muted">Claim a small monthly slot. A zone rep coordinates and documents every delivery.</p>

      <Card className="mt-4" data-testid="card-care-summary">
        {s ? (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                [s.householdsCount, plural(s.householdsCount, "household", "households")],
                [s.openSlotsCount, plural(s.openSlotsCount, "open slot", "open slots")],
                [s.commitmentsCount, plural(s.commitmentsCount, "pledge", "pledges")],
              ].map(([n, l]) => (
                <div key={l as string}>
                  <div className="num text-[22px] font-semibold text-ink">{n}</div>
                  <div className="text-[12px] text-ink-muted">{l}</div>
                </div>
              ))}
            </div>
            <Divider />
            <p className="num text-[13px] text-ink">{inr(s.committedAmountInr)} committed of {inr(s.goalAmountInr)}</p>
            {s.donorCities.length > 0 && <p className="mt-1 text-[12px] text-ink-muted">Pledges from {s.donorCities.slice(0, 6).join(", ")}</p>}
          </>
        ) : summary.isError ? (
          <p className="text-[13px] text-ink-muted">Totals unavailable right now.</p>
        ) : (
          <Skeleton className="h-16 w-full" />
        )}
      </Card>

      <SectionTitle
        eyebrow="Claim a slot"
        title="Care plans"
        action={
          isZoneRep ? (
            <Button variant="secondary" className="px-3" onClick={() => setCreating(true)} data-testid="button-create-plan"><Plus size={16} /> New</Button>
          ) : (
            <span className="flex items-center gap-1 text-[12px] text-ink-muted" data-testid="text-create-plan-locked"><Lock size={12} /> Zone Reps open plans</span>
          )
        }
      />
      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex w-max gap-1.5">
          {(["all", "sole_breadwinner", "collective_zone_fund", "zakat_ul_fitr"] as KindFilter[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              data-testid={`filter-kind-${k}`}
              className={cn("min-h-11 rounded-lg border px-3 text-[13px] font-semibold", kind === k ? "border-emerald bg-emerald text-canvas" : "border-line bg-surface text-ink")}
            >
              {k === "all" ? "All" : KIND_LABEL[k]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 space-y-3">
        {plans.isLoading && [0, 1].map((i) => <SkeletonCard key={i} />)}
        {plans.isError && <ErrorState onRetry={() => plans.refetch()} />}
        {plans.data?.length === 0 && <EmptyState title="No plans here yet" body="Zone reps open plans after a Janazah, with the family's consent." />}
        {plans.data?.map((p) => (
          <PlanCard key={p.id} p={p} highlight={p.id === focusId} onClaim={(slot) => requireAuth(() => setClaim({ plan: p, slot }))} />
        ))}
      </div>

      <SectionTitle eyebrow="Ramadan" title="Zakat-ul-Fitr calculator" />
      <FitrCalculator />

      <Campaigns />
      <Feed />
      <MyCommitments />

      <CommitSheet plan={claim?.plan ?? null} slot={claim?.slot ?? null} onClose={() => setClaim(null)} />
      {isZoneRep && <CreatePlanSheet open={creating} onClose={() => setCreating(false)} />}
    </div>
  );
}

function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
