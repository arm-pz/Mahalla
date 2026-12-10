import { lazy, Suspense, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import {
  useCreateJanazah,
  getListJanazahsQueryKey,
  getGetJanazahSummaryQueryKey,
  getListCarePlansQueryKey,
  getGetCareSummaryQueryKey,
  SalahAnchor,
  type JanazahInput,
} from "@workspace/api-client-react";
import { Sheet, Field, TextInput, TextArea, Button, Skeleton, Divider } from "@/components/ui-kit";
import { useSession } from "@/hooks/use-session";
import { SALAH_LABEL, errorText, cn } from "@/lib/format";

const MapPicker = lazy(() => import("@/components/map-picker"));

function defaultLocalTime() {
  const d = new Date(Date.now() + 2 * 3600 * 1000);
  d.setMinutes(0, 0, 0);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function PostJanazahSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { isZoneRep } = useSession();
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const [deceasedName, setName] = useState("");
  const [mosqueName, setMosque] = useState("");
  const [locality, setLocality] = useState("");
  const [lat, setLat] = useState(11.0168);
  const [lng, setLng] = useState(76.9558);
  const [anchor, setAnchor] = useState<SalahAnchor>("after_asr");
  const [time, setTime] = useState(defaultLocalTime);
  const [withPlan, setWithPlan] = useState(false);
  const [household, setHousehold] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const create = useCreateJanazah({
    mutation: {
      onSuccess: (j) => {
        qc.invalidateQueries({ queryKey: getListJanazahsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetJanazahSummaryQueryKey() });
        qc.invalidateQueries({ queryKey: getListCarePlansQueryKey() });
        qc.invalidateQueries({ queryKey: getGetCareSummaryQueryKey() });
        onClose();
        setLocation(`/janazah/${j.id}`);
      },
      onError: (e) => setErr(errorText(e)),
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (deceasedName.trim().length < 2 || mosqueName.trim().length < 2 || locality.trim().length < 2) {
      setErr("Name, mosque and locality are each required.");
      return;
    }
    if (withPlan && household.trim().length < 5) {
      setErr("Add a short non-identifying household summary (5+ characters).");
      return;
    }
    const data: JanazahInput = {
      deceasedName: deceasedName.trim(),
      mosqueName: mosqueName.trim(),
      locality: locality.trim(),
      lat,
      lng,
      salahAnchor: anchor,
      prayerTimeIso: new Date(time).toISOString(),
      ...(isZoneRep && withPlan ? { carePlan: { householdSummary: household.trim() } } : {}),
    };
    create.mutate({ data });
  };

  return (
    <Sheet open={open} onClose={onClose} title="Post a Janazah notice">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name of the deceased">
          <TextInput value={deceasedName} onChange={(e) => setName(e.target.value)} placeholder="e.g. Janab Abdul Kareem" maxLength={120} data-testid="input-deceased-name" />
        </Field>
        <Field label="Masjid for the prayer">
          <TextInput value={mosqueName} onChange={(e) => setMosque(e.target.value)} placeholder="e.g. Ukkadam Jamia Masjid" maxLength={120} data-testid="input-mosque" />
        </Field>
        <Field label="Locality">
          <TextInput value={locality} onChange={(e) => setLocality(e.target.value)} placeholder="e.g. Ukkadam, Coimbatore" maxLength={120} data-testid="input-locality" />
        </Field>
        <Field label="Prayer anchor">
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(SALAH_LABEL) as SalahAnchor[]).map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAnchor(a)}
                data-testid={`option-anchor-${a}`}
                className={cn(
                  "min-h-11 rounded-lg border px-1 text-[13px] font-semibold",
                  anchor === a ? "border-emerald bg-emerald text-canvas" : "border-line bg-surface text-ink",
                )}
              >
                {SALAH_LABEL[a]}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Expected prayer time" hint="Your best estimate. The masjid may adjust it.">
          <TextInput type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} className="num" data-testid="input-prayer-time" />
        </Field>
        <Field label="Masjid location" hint="Tap the map or drag the pin to the masjid entrance.">
          <Suspense fallback={<Skeleton className="h-56 w-full" />}>
            <MapPicker lat={lat} lng={lng} onPick={(a, b) => { setLat(a); setLng(b); }} />
          </Suspense>
          <span className="num mt-1 block text-[12px] text-ink-muted" data-testid="text-coords">{lat.toFixed(5)}, {lng.toFixed(5)}</span>
        </Field>

        <Divider brass />
        {isZoneRep ? (
          <div>
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
              <span>
                <span className="block text-[15px] font-semibold text-ink">Sole Breadwinner Care Plan</span>
                <span className="block text-[12px] text-ink-muted">Opens a 12-month anonymous care plan with standard slots.</span>
              </span>
              <input type="checkbox" checked={withPlan} onChange={(e) => setWithPlan(e.target.checked)} className="h-6 w-6 accent-[var(--brand-primary)]" data-testid="toggle-care-plan" />
            </label>
            {withPlan && (
              <div className="mt-3">
                <Field label="Household summary" hint="Non-identifying only. No names, phone numbers or addresses.">
                  <TextArea value={household} onChange={(e) => setHousehold(e.target.value)} maxLength={160} placeholder="Sole breadwinner passed · 3 school-age children" data-testid="input-household-summary" />
                </Field>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-2 text-[13px] text-ink-muted" data-testid="text-care-plan-locked">
            <Lock size={15} className="mt-0.5 shrink-0" />
            Sole Breadwinner Care Plans are opened by verified Zone Reps after speaking with the family.
          </div>
        )}

        {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn" data-testid="text-form-error">{err}</p>}
        <Button type="submit" className="w-full" disabled={create.isPending} data-testid="button-submit-janazah">
          {create.isPending ? "Posting…" : "Post notice"}
        </Button>
      </form>
    </Sheet>
  );
}
