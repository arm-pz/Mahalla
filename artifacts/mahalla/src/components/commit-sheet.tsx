import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, Minus, Plus } from "lucide-react";
import {
  useCreateCareCommitment,
  getListCarePlansQueryKey,
  getGetCareSummaryQueryKey,
  getListPublicCommitmentFeedQueryKey,
  getListMyCommitmentsQueryKey,
  getGetLedgerSummaryQueryKey,
  getGetCarePlanQueryKey,
  type CarePlan,
  type CareSlot,
  type CommitmentReceipt,
} from "@workspace/api-client-react";
import { calculateCommitmentTotal } from "@workspace/domain";
import { Sheet, Field, TextInput, Button, Segmented, Divider, linkBtn } from "@/components/ui-kit";
import { inr, errorText } from "@/lib/format";

export function CommitSheet({ plan, slot, onClose }: { plan: CarePlan | null; slot: CareSlot | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [count, setCount] = useState(1);
  const [months, setMonths] = useState<1 | 3 | 6 | 12>(12);
  const [city, setCity] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CommitmentReceipt | null>(null);

  const commit = useCreateCareCommitment({
    mutation: {
      onSuccess: (r) => {
        setReceipt(r);
        qc.invalidateQueries({ queryKey: getListCarePlansQueryKey() });
        qc.invalidateQueries({ queryKey: getGetCareSummaryQueryKey() });
        qc.invalidateQueries({ queryKey: getListPublicCommitmentFeedQueryKey() });
        qc.invalidateQueries({ queryKey: getListMyCommitmentsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetLedgerSummaryQueryKey() });
        if (plan) qc.invalidateQueries({ queryKey: getGetCarePlanQueryKey(plan.id) });
      },
      onError: (e) => setErr(errorText(e)),
    },
  });

  const close = () => {
    setReceipt(null);
    setErr(null);
    setCount(1);
    setCity("");
    onClose();
  };

  const open = !!plan && !!slot;
  if (!open) return null;
  const monthly = slot.cadence === "monthly";
  const effMonths = monthly ? months : 1;
  const totals = calculateCommitmentTotal(slot.unitAmountInr, count, effMonths, slot.cadence);
  const maxCount = Math.max(1, slot.slotsRemaining);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    commit.mutate({
      id: plan.id,
      data: { slotId: slot.id, slotsCount: count, monthsCommitted: effMonths, ...(city.trim() ? { donorCity: city.trim() } : {}) },
    });
  };

  if (receipt)
    return (
      <Sheet open onClose={close} title="Commitment logged">
        <div className="rise" data-testid="sheet-receipt">
          <div className="flex items-center gap-2 text-ok">
            <CheckCircle2 size={22} />
            <span className="font-semibold">JazakAllahu khayran</span>
          </div>
          <p className="mt-3 rounded-lg bg-ok-bg px-3 py-3 text-[15px] text-ok" data-testid="text-coordination-note">{receipt.coordinationNote}</p>
          <dl className="mt-4 space-y-2 text-[14px]">
            {[
              ["Plan", receipt.anonymousCode],
              ["Slot", receipt.slotTitle ?? "Open pledge"],
              ["Per period", inr(receipt.perPeriodInr)],
              ["Duration", `${receipt.monthsCommitted} month${receipt.monthsCommitted > 1 ? "s" : ""} · ${receipt.slotsCount} slot${receipt.slotsCount > 1 ? "s" : ""}`],
              ["Total", inr(receipt.totalInr)],
              ["Coordinated by", receipt.trustOrMasjidLabel],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-line pb-2">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="num text-right font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <a href="https://www.launchgood.com" target="_blank" rel="noreferrer" className={`${linkBtn.secondary} mt-4 w-full`} data-testid="link-launchgood">
            Or Donate Online Now via LaunchGood <ExternalLink size={15} />
          </a>
          <Button className="mt-2 w-full" onClick={close} data-testid="button-done">Done</Button>
        </div>
      </Sheet>
    );

  return (
    <Sheet open onClose={close} title="Claim a slot">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <div className="num text-[13px] font-semibold text-ink-muted">{plan.anonymousCode} · {plan.zoneName}</div>
          <div className="font-display text-[22px] text-ink">{slot.title}</div>
          <div className="num text-[14px] text-ink">{inr(slot.unitAmountInr)}{monthly ? "/mo" : " once"} per slot · {slot.slotsRemaining} left</div>
        </div>
        <Field label="Slots">
          <div className="flex items-center gap-3">
            <Button type="button" variant="secondary" className="px-0" onClick={() => setCount((c) => Math.max(1, c - 1))} aria-label="Fewer" data-testid="button-slots-minus"><Minus size={18} /></Button>
            <span className="num w-10 text-center text-[22px] font-semibold" data-testid="text-slots-count">{count}</span>
            <Button type="button" variant="secondary" className="px-0" onClick={() => setCount((c) => Math.min(maxCount, c + 1))} aria-label="More" data-testid="button-slots-plus"><Plus size={18} /></Button>
          </div>
        </Field>
        {monthly ? (
          <Field label="Duration">
            <Segmented
              testId="option-months"
              value={months}
              onChange={setMonths}
              options={[1, 3, 6, 12].map((m) => ({ value: m as 1 | 3 | 6 | 12, label: `${m} mo` }))}
            />
          </Field>
        ) : (
          <p className="text-[13px] text-ink-muted">One-time slot. Given once.</p>
        )}
        <Field label="Your city (optional)" hint="Shown publicly with the amount. Your name is never shown.">
          <TextInput value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} placeholder="e.g. Bengaluru or Dubai" data-testid="input-donor-city" />
        </Field>
        <Divider brass />
        <div className="num space-y-1">
          <div className="flex justify-between text-[14px] text-ink-muted"><span>{monthly ? "Per month" : "Amount"}</span><span data-testid="text-per-period">{inr(totals.perPeriodInr)}</span></div>
          <div className="flex justify-between text-[20px] font-semibold text-ink"><span>Total</span><span data-testid="text-total">{inr(totals.totalInr)}</span></div>
        </div>
        <p className="text-[12px] text-ink-muted">This is a pledge, not a payment. The zone trust coordinates the transfer with you.</p>
        {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn" data-testid="text-commit-error">{err}</p>}
        <Button type="submit" className="w-full" disabled={commit.isPending || slot.slotsRemaining < 1} data-testid="button-submit-commitment">
          {commit.isPending ? "Logging…" : `Commit ${inr(totals.totalInr)}`}
        </Button>
      </form>
    </Sheet>
  );
}
