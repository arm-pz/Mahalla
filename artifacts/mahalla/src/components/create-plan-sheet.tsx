import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateCarePlan,
  getListCarePlansQueryKey,
  getGetCareSummaryQueryKey,
  getGetLedgerSummaryQueryKey,
  type CarePlanKind,
  type CareSlotInput,
} from "@workspace/api-client-react";
import { Sheet, Field, TextInput, TextArea, Button, Segmented } from "@/components/ui-kit";
import { useSession } from "@/hooks/use-session";
import { errorText, inr, cn } from "@/lib/format";

const PRESETS: Record<CarePlanKind, CareSlotInput[]> = {
  sole_breadwinner: [
    { category: "grocery_kit", title: "Monthly Grocery Kit", unitAmountInr: 1000, slotsTotal: 12, cadence: "monthly" },
    { category: "school_fees", title: "School Fees", unitAmountInr: 1500, slotsTotal: 12, cadence: "monthly" },
    { category: "rent_utilities", title: "Rent & Utilities Share", unitAmountInr: 500, slotsTotal: 12, cadence: "monthly" },
  ],
  collective_zone_fund: [
    { category: "micro_pool", title: "Standing Care Micro-Pool", unitAmountInr: 100, slotsTotal: 40, cadence: "monthly" },
    { category: "micro_pool", title: "Standing Care Share", unitAmountInr: 500, slotsTotal: 20, cadence: "monthly" },
  ],
  zakat_ul_fitr: [{ category: "fitr_ration", title: "Fitr Ration Kit", unitAmountInr: 120, slotsTotal: 50, cadence: "one_time" }],
};

export function CreatePlanSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [kind, setKind] = useState<CarePlanKind>("collective_zone_fund");
  const [zone, setZone] = useState(user?.zoneName ?? "");
  const [summary, setSummary] = useState("");
  const [goal, setGoal] = useState("3000");
  const [picked, setPicked] = useState<number[]>([0, 1, 2]);
  const [err, setErr] = useState<string | null>(null);

  const create = useCreateCarePlan({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCarePlansQueryKey() });
        qc.invalidateQueries({ queryKey: getGetCareSummaryQueryKey() });
        qc.invalidateQueries({ queryKey: getGetLedgerSummaryQueryKey() });
        setSummary("");
        onClose();
      },
      onError: (e) => setErr(errorText(e)),
    },
  });

  const slots = PRESETS[kind].filter((_, i) => picked.includes(i));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    const g = Number(goal);
    if (zone.trim().length < 2) return setErr("Zone name is required.");
    if (summary.trim().length < 5) return setErr("Add a non-identifying summary (5+ characters).");
    if (!(g >= 100)) return setErr("Goal must be at least ₹100.");
    if (slots.length === 0) return setErr("Pick at least one slot.");
    create.mutate({ data: { kind, zoneName: zone.trim(), householdSummary: summary.trim(), goalAmountInr: g, slots } });
  };

  return (
    <Sheet open={open} onClose={onClose} title="New care plan or fund">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Kind">
          <Segmented
            testId="option-kind"
            value={kind}
            onChange={(k) => { setKind(k); setPicked(PRESETS[k].map((_, i) => i)); }}
            options={[
              { value: "sole_breadwinner", label: "Household" },
              { value: "collective_zone_fund", label: "Zone fund" },
              { value: "zakat_ul_fitr", label: "Fitr" },
            ]}
          />
        </Field>
        <Field label="Zone">
          <TextInput value={zone} onChange={(e) => setZone(e.target.value)} maxLength={80} placeholder="e.g. Ukkadam" data-testid="input-plan-zone" />
        </Field>
        <Field label="Summary" hint="Non-identifying only. Never names, phone numbers or addresses.">
          <TextArea value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={160} placeholder="Standing care for widows and elders in the zone" data-testid="input-plan-summary" />
        </Field>
        <Field label={kind === "zakat_ul_fitr" ? "Total goal (₹)" : "Monthly goal (₹)"}>
          <TextInput inputMode="numeric" value={goal} onChange={(e) => setGoal(e.target.value.replace(/\D/g, ""))} className="num" data-testid="input-plan-goal" />
        </Field>
        <Field label="Slots">
          <div className="space-y-1.5">
            {PRESETS[kind].map((s, i) => {
              const on = picked.includes(i);
              return (
                <button
                  type="button"
                  key={s.title}
                  onClick={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))}
                  className={cn("flex min-h-11 w-full items-center justify-between rounded-lg border px-3 text-left text-[14px]", on ? "border-emerald text-ink" : "border-line text-ink-muted")}
                  data-testid={`option-slot-${i}`}
                >
                  <span className="font-semibold">{s.title}</span>
                  <span className="num">{inr(s.unitAmountInr)}{s.cadence === "monthly" ? "/mo" : ""} × {s.slotsTotal}</span>
                </button>
              );
            })}
          </div>
        </Field>
        {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn">{err}</p>}
        <Button type="submit" className="w-full" disabled={create.isPending} data-testid="button-submit-plan">
          {create.isPending ? "Creating…" : "Create plan"}
        </Button>
      </form>
    </Sheet>
  );
}
