import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Lock, Plus } from "lucide-react";
import {
  useGetLedgerSummary,
  useListDistributionLogs,
  useListCarePlans,
  useCreateDistributionLog,
  useCreateMasjidRegistration,
  useListMasjidRegistrations,
  getListDistributionLogsQueryKey,
  getGetLedgerSummaryQueryKey,
  getListMasjidRegistrationsQueryKey,
  type ListDistributionLogsParams,
} from "@workspace/api-client-react";
import { Card, Button, SectionTitle, SkeletonCard, ErrorState, EmptyState, Divider, Field, TextInput, TextArea, Sheet, Skeleton, cnBar } from "@/components/ledger-kit";
import { useSession } from "@/hooks/use-session";
import { inr, shortDate, errorText, cn } from "@/lib/format";

function LogDeliverySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const plans = useListCarePlans();
  const [planId, setPlanId] = useState("");
  const [month, setMonth] = useState(() => new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" }));
  const [summary, setSummary] = useState("");
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const create = useCreateDistributionLog({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDistributionLogsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetLedgerSummaryQueryKey() });
        setSummary("");
        setAmount("");
        onClose();
      },
      onError: (e) => setErr(errorText(e)),
    },
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!planId) return setErr("Choose the plan this delivery belongs to.");
    if (month.trim().length < 3) return setErr("Add the month, e.g. December 2026.");
    if (summary.trim().length < 5) return setErr("Describe what was delivered (5+ characters).");
    if (!(Number(amount) >= 1)) return setErr("Enter the amount disbursed.");
    create.mutate({ data: { planId, monthLabel: month.trim(), summary: summary.trim(), amountDisbursedInr: Number(amount) } });
  };
  return (
    <Sheet open={open} onClose={onClose} title="Log a delivery">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Care plan">
          {plans.isLoading ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <select value={planId} onChange={(e) => setPlanId(e.target.value)} className="num min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-[15px] text-ink" data-testid="select-plan">
              <option value="">Select a plan</option>
              {plans.data?.map((p) => (
                <option key={p.id} value={p.id}>{p.anonymousCode} · {p.zoneName}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Month">
          <TextInput value={month} onChange={(e) => setMonth(e.target.value)} maxLength={40} data-testid="input-month" />
        </Field>
        <Field label="What was delivered" hint="Non-identifying. Describe the kit or receipt, never the family.">
          <TextArea value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={240} placeholder="Grocery kit: 10 kg rice, 2 L oil, dal, milk powder" data-testid="input-delivery-summary" />
        </Field>
        <Field label="Amount disbursed (₹)">
          <TextInput inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="num" data-testid="input-amount" />
        </Field>
        {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn">{err}</p>}
        <Button type="submit" className="w-full" disabled={create.isPending} data-testid="button-submit-delivery">
          {create.isPending ? "Logging…" : "Log delivery"}
        </Button>
      </form>
    </Sheet>
  );
}

function RegisterMasjid() {
  const qc = useQueryClient();
  const empty = { orgName: "", zoneName: "", contactName: "", contactInfo: "", notes: "" };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const reg = useCreateMasjidRegistration({
    mutation: {
      onSuccess: (r) => {
        setDone(r.orgName);
        setF(empty);
        qc.invalidateQueries({ queryKey: getListMasjidRegistrationsQueryKey() });
      },
      onError: (e) => setErr(errorText(e)),
    },
  });
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (f.orgName.trim().length < 2 || f.zoneName.trim().length < 2 || f.contactName.trim().length < 2) return setErr("Masjid, zone and contact name are required.");
    if (f.contactInfo.trim().length < 5) return setErr("Add a phone number or email we can reach.");
    reg.mutate({
      data: {
        orgName: f.orgName.trim(),
        zoneName: f.zoneName.trim(),
        contactName: f.contactName.trim(),
        contactInfo: f.contactInfo.trim(),
        ...(f.notes.trim() ? { notes: f.notes.trim() } : {}),
      },
    });
  };
  return (
    <Card accent="brass" data-testid="card-register-masjid">
      <p className="text-[14px] text-ink">Run a masjid committee or a zone trust? Register to become the verifying hand for your mahalla. No account needed.</p>
      {done && <p className="mt-3 rounded-lg bg-ok-bg px-3 py-2 text-[14px] font-medium text-ok" data-testid="text-registration-success">{done} is registered. A coordinator will reach out.</p>}
      <form onSubmit={submit} className="mt-4 space-y-3">
        <Field label="Masjid or trust name"><TextInput value={f.orgName} onChange={set("orgName")} maxLength={120} placeholder="e.g. Kottaimedu Jamath Trust" data-testid="input-org-name" /></Field>
        <Field label="Zone / locality"><TextInput value={f.zoneName} onChange={set("zoneName")} maxLength={80} placeholder="e.g. Kottaimedu" data-testid="input-reg-zone" /></Field>
        <Field label="Contact person"><TextInput value={f.contactName} onChange={set("contactName")} maxLength={80} data-testid="input-contact-name" /></Field>
        <Field label="Phone or email"><TextInput value={f.contactInfo} onChange={set("contactInfo")} maxLength={120} data-testid="input-contact-info" /></Field>
        <Field label="Notes (optional)"><TextArea value={f.notes} onChange={set("notes")} maxLength={500} data-testid="input-notes" /></Field>
        {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn">{err}</p>}
        <Button type="submit" className="w-full" disabled={reg.isPending} data-testid="button-register-masjid">
          {reg.isPending ? "Submitting…" : "Register"}
        </Button>
      </form>
    </Card>
  );
}

function Registrations() {
  const q = useListMasjidRegistrations({ query: { queryKey: getListMasjidRegistrationsQueryKey() } });
  return (
    <>
      <SectionTitle eyebrow="Zone Rep" title="Submitted registrations" />
      {q.isLoading && <Skeleton className="h-24 w-full rounded-2xl" />}
      {q.isError && <ErrorState onRetry={() => q.refetch()} />}
      {q.data?.length === 0 && <EmptyState title="No registrations yet" body="New masjid and trust intakes will appear here." />}
      {!!q.data?.length && (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {q.data.map((r) => (
              <li key={r.id} className="py-3" data-testid={`row-registration-${r.id}`}>
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-ink">{r.orgName}</span>
                  <span className="text-[12px] text-ink-muted">{shortDate(r.createdAtIso)}</span>
                </div>
                <div className="text-[13px] text-ink-muted">{r.zoneName} · {r.contactName} · <span className="num">{r.contactInfo}</span></div>
                {r.notes && <div className="mt-1 text-[13px] text-ink">{r.notes}</div>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export default function LedgerPage() {
  const { isZoneRep } = useSession();
  const [zone, setZone] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);
  const summary = useGetLedgerSummary();
  const params: ListDistributionLogsParams | undefined = zone ? { zoneName: zone } : undefined;
  const logs = useListDistributionLogs(params, { query: { queryKey: getListDistributionLogsQueryKey(params) } });
  const s = summary.data;

  return (
    <div>
      <h1 className="font-display text-[28px] leading-none text-ink">Transparency Ledger</h1>
      <p className="mt-1 text-[13px] text-ink-muted">Every rupee pledged, every kit delivered, by zone and anonymous code.</p>

      <Card className="mt-4" data-testid="card-ledger-totals">
        {s ? (
          <div className="grid grid-cols-2 gap-y-3">
            <div><div className="text-[12px] text-ink-muted">Disbursed</div><div className="num text-[22px] font-semibold text-ink">{inr(s.totalDisbursedInr)}</div></div>
            <div><div className="text-[12px] text-ink-muted">Deliveries</div><div className="num text-[22px] font-semibold text-ink">{s.deliveriesCount}</div></div>
            <div><div className="text-[12px] text-ink-muted">Committed</div><div className="num text-[16px] font-semibold text-ink">{inr(s.totalCommittedInr)}</div></div>
            <div><div className="text-[12px] text-ink-muted">Goal</div><div className="num text-[16px] font-semibold text-ink">{inr(s.totalGoalInr)}</div></div>
          </div>
        ) : summary.isError ? (
          <ErrorState onRetry={() => summary.refetch()} />
        ) : (
          <Skeleton className="h-24 w-full" />
        )}
      </Card>

      <SectionTitle eyebrow="By zone" title="Goal, pledged, delivered" />
      {summary.isLoading && <SkeletonCard />}
      {s && s.zones.length === 0 && <EmptyState title="No zones yet" body="Zones appear once a trust opens its first care plan." />}
      {s && s.zones.length > 0 && (
        <Card className="py-1">
          <ul className="divide-y divide-line">
            {s.zones.map((z) => {
              const g = Math.max(1, z.goalAmountInr);
              return (
                <li key={z.zoneName} className="py-3" data-testid={`row-zone-${z.zoneName}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[19px] text-ink">{z.zoneName}</span>
                    <span className="text-[12px] text-ink-muted"><span className="num">{z.plansCount}</span> plans · <span className="num">{z.deliveriesCount}</span> deliveries</span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {[
                      ["Goal", z.goalAmountInr, "bg-line"],
                      ["Pledged", z.committedAmountInr, "bg-emerald"],
                      ["Delivered", z.disbursedInr, "bg-brass"],
                    ].map(([l, v, c]) => (
                      <div key={l as string} className="grid grid-cols-[72px_1fr_auto] items-center gap-2 text-[12px]">
                        <span className="text-ink-muted">{l}</span>
                        <div className="h-2 overflow-hidden rounded-full bg-canvas"><div className={cnBar(c as string)} style={{ transform: `scaleX(${Math.min(1, (v as number) / g)})` }} /></div>
                        <span className="num w-[72px] text-right text-ink">{inr(v as number)}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setZone(zone === z.zoneName ? null : z.zoneName)}
                    className={cn("mt-1 min-h-11 text-[13px] font-semibold", zone === z.zoneName ? "text-ink" : "text-emerald")}
                    data-testid={`button-filter-zone-${z.zoneName}`}
                  >
                    {zone === z.zoneName ? "Showing this zone · clear" : "Show deliveries"}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <SectionTitle
        eyebrow="Proof of distribution"
        title={zone ? `Deliveries · ${zone}` : "Delivery log"}
        action={
          isZoneRep ? (
            <Button variant="secondary" className="px-3" onClick={() => setLogging(true)} data-testid="button-log-delivery"><Plus size={16} /> Log</Button>
          ) : (
            <span className="flex items-center gap-1 text-[12px] text-ink-muted" data-testid="text-log-locked"><Lock size={12} /> Zone Reps log</span>
          )
        }
      />
      {logs.isLoading && <SkeletonCard />}
      {logs.isError && <ErrorState onRetry={() => logs.refetch()} />}
      {logs.data?.length === 0 && <EmptyState title="No deliveries logged yet" body="When a zone rep hands over a kit or pays a fee, the record appears here." />}
      {!!logs.data?.length && (
        <ol className="relative ml-2 border-l border-line pl-5">
          {logs.data.map((l) => (
            <li key={l.id} className="relative pb-4" data-testid={`row-log-${l.id}`}>
              <span className="absolute -left-[26px] top-5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brass" />
              <Card>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="num font-semibold text-ink">{l.anonymousCode}</span>
                  <span className="num text-[15px] font-semibold text-ink">{inr(l.amountDisbursedInr)}</span>
                </div>
                <div className="text-[12px] text-ink-muted">{l.monthLabel} · {l.zoneName}</div>
                <p className="mt-2 text-[14px] text-ink">{l.summary}</p>
                {l.proofPhotoUrl && <img src={l.proofPhotoUrl} alt="Delivery proof (non-identifying)" className="mt-2 max-h-48 w-full rounded-lg object-cover" loading="lazy" />}
                <Divider />
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="flex items-center gap-1 font-semibold text-ok"><BadgeCheck size={13} /> {l.verifiedByLabel}</span>
                  <span className="text-ink-muted">{shortDate(l.loggedAtIso)}</span>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}

      <SectionTitle eyebrow="Join the network" title="Register Your Masjid / Zone Trust" />
      <RegisterMasjid />

      {isZoneRep && <Registrations />}
      {isZoneRep && <LogDeliverySheet open={logging} onClose={() => setLogging(false)} />}
    </div>
  );
}
