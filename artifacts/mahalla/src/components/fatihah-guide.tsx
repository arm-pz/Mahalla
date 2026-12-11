import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useGetFatihah } from "@workspace/api-client-react";
import { Card, Pill, Skeleton, Button } from "@/components/ui-kit";

export function FatihahGuide() {
  const [open, setOpen] = useState(false);
  const f = useGetFatihah();
  return (
    <Card>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
        data-testid="button-toggle-guide"
      >
        <span>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">The 4-Takbir prayer</span>
          <span className="font-display block text-[20px] text-ink">How to Pray Janazah (Surah Al-Fatihah)</span>
        </span>
        <ChevronDown size={20} className={`text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-3 rise">
          <p className="text-[13px] text-ink-muted">Stand silently, facing the Qibla. There is no ruku or sujood. Follow the local imam.</p>
          <ol className="mt-4 space-y-4">
            <li className="flex gap-3">
              <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald text-[13px] font-semibold text-canvas">1</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">First Takbir, then recite Surah Al-Fatihah</p>
                {f.isLoading && <div className="mt-3 space-y-2"><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-4/5" /></div>}
                {f.isError && (
                  <div className="mt-2 text-[13px] text-ink-muted">
                    The verses could not load. <Button variant="ghost" className="px-2" onClick={() => f.refetch()}>Retry</Button>
                  </div>
                )}
                {f.data && (
                  <div className="mt-3 border-t border-line pt-3">
                    {f.data.source === "fallback" && <Pill tone="ok" className="mb-2" data-testid="text-fatihah-source">Verified text</Pill>}
                    <div className="space-y-3">
                      {f.data.verses.map((v) => (
                        <div key={v.key} data-testid={`verse-${v.key}`}>
                          <p lang="ar" dir="rtl" className="arabic text-right text-[23px] text-ink">{v.arabic}</p>
                          <p className="text-[14px] text-ink-muted"><span className="num mr-1 text-[11px]">{v.key}</span>{v.en}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[11px] text-ink-muted" data-testid="text-fatihah-attribution">{f.data.surah} · {f.data.attribution}</p>
                  </div>
                )}
              </div>
            </li>
            {[
              ["Second Takbir, then send Salawat upon the Prophet", "Recite the Durood Ibrahim, as in the final sitting of salah."],
              ["Third Takbir, then make dua for the deceased", "Ask Allah for forgiveness and mercy for them, in Arabic or your own words."],
              ["Fourth Takbir, a brief pause, then Salam", "Pause briefly, then turn your head to the right to end the prayer."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald text-[13px] font-semibold text-canvas">{i + 2}</span>
                <div>
                  <p className="font-semibold text-ink">{t}</p>
                  <p className="text-[14px] text-ink-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}
