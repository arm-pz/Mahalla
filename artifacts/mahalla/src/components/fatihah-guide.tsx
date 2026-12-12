import { useState, type ReactNode } from "react";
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
          <span className="block text-[13px] font-medium text-ink-muted">The 4-Takbir prayer</span>
          <span className="font-display block text-[20px] text-ink">How to Pray Janazah (Surah Al-Fatihah)</span>
        </span>
        <ChevronDown size={20} className={`text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-3 rise">
          <p className="text-[13px] text-ink-muted">Stand silently, facing the Qibla. There is no ruku or sujood. Follow the local imam.</p>
          <ol className="mt-4 space-y-4">
            <li className="flex gap-3">
              <StepNum n={1} />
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
            <Step n={2} title="Second Takbir, then send Salawat upon the Prophet" note="Recite the Durood Ibrahim, as in the final sitting of salah.">
              <Dua id="durood" lines={DUROOD} source="Durood Ibrahim · Sahih al-Bukhari 3370" />
            </Step>
            <Step n={3} title="Third Takbir, then make dua for the deceased" note="Ask Allah for forgiveness and mercy for them. Below is the dua the Prophet, peace be upon him, made at a Janazah. Your own words are also fine.">
              <Dua id="dua-deceased" lines={DUA_DECEASED} source="Dua for the deceased · Sahih Muslim 963" footnote="For a woman, say lahā and -hā (لَهَا، ـهَا) in place of lahu and -hu." />
            </Step>
            <Step n={4} title="Fourth Takbir, a brief pause, then Salam" note="Pause briefly, then turn your head to the right to end the prayer." />
          </ol>
        </div>
      )}
    </Card>
  );
}

type DuaLine = { ar: string; tr: string; en: string };

// Durood Ibrahim, as narrated in Sahih al-Bukhari 3370.
const DUROOD: DuaLine[] = [
  { ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ", tr: "Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad", en: "O Allah, send prayers upon Muhammad and upon the family of Muhammad," },
  { ar: "كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ", tr: "kamā ṣallayta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka Ḥamīdun Majīd", en: "as You sent prayers upon Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious." },
  { ar: "اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ", tr: "Allāhumma bārik ʿalā Muḥammadin wa ʿalā āli Muḥammad", en: "O Allah, send blessings upon Muhammad and upon the family of Muhammad," },
  { ar: "كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ", tr: "kamā bārakta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka Ḥamīdun Majīd", en: "as You sent blessings upon Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious." },
];

// The Prophet's dua at a Janazah, narrated by Awf ibn Malik in Sahih Muslim 963.
const DUA_DECEASED: DuaLine[] = [
  { ar: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ", tr: "Allāhumma-ghfir lahu warḥamhu, wa ʿāfihi waʿfu ʿanhu", en: "O Allah, forgive him and have mercy on him, keep him safe and pardon him." },
  { ar: "وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ", tr: "wa akrim nuzulahu, wa wassiʿ mudkhalahu", en: "Honour his resting place and make his entrance wide." },
  { ar: "وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ", tr: "waghsilhu bil-māʾi wath-thalji wal-barad", en: "Wash him with water, snow and hail," },
  { ar: "وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ", tr: "wa naqqihi minal-khaṭāyā kamā naqqaytath-thawbal-abyaḍa minad-danas", en: "and cleanse him of sins as a white garment is cleansed of dirt." },
  { ar: "وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ، وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ، وَزَوْجًا خَيْرًا مِنْ زَوْجِهِ", tr: "wa abdilhu dāran khayran min dārihi, wa ahlan khayran min ahlihi, wa zawjan khayran min zawjihi", en: "Give him a home better than his home, a family better than his family, and a spouse better than his spouse." },
  { ar: "وَأَدْخِلْهُ الْجَنَّةَ، وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَمِنْ عَذَابِ النَّارِ", tr: "wa adkhilhul-jannata, wa aʿidhhu min ʿadhābil-qabri wa min ʿadhābin-nār", en: "Admit him to Paradise, and protect him from the punishment of the grave and the punishment of the Fire." },
];

function StepNum({ n }: { n: number }) {
  return <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald text-[13px] font-semibold text-canvas">{n}</span>;
}

function Step({ n, title, note, children }: { n: number; title: string; note: string; children?: ReactNode }) {
  return (
    <li className="flex gap-3">
      <StepNum n={n} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        <p className="text-[14px] text-ink-muted">{note}</p>
        {children}
      </div>
    </li>
  );
}

function Dua({ id, lines, source, footnote }: { id: string; lines: DuaLine[]; source: string; footnote?: string }) {
  return (
    <div className="mt-3 border-t border-line pt-3" data-testid={`dua-${id}`}>
      <div className="space-y-3">
        {lines.map((l) => (
          <div key={l.tr}>
            <p lang="ar" dir="rtl" className="arabic text-right text-[23px] text-ink">{l.ar}</p>
            <p className="text-[14px] italic text-ink">{l.tr}</p>
            <p className="text-[14px] text-ink-muted">{l.en}</p>
          </div>
        ))}
      </div>
      {footnote && <p className="mt-3 text-[13px] text-ink-muted">{footnote}</p>}
      <p className="mt-3 text-[11px] text-ink-muted">{source}</p>
    </div>
  );
}
