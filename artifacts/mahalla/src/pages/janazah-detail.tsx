import { Link, useParams } from "wouter";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Check, Copy, Lock, MapPin, MessageCircle, Navigation, Share2 } from "lucide-react";
import {
  useGetJanazah,
  useGetCarePlan,
  useConfirmJanazah,
  useVerifyJanazahAsMosque,
  getGetJanazahQueryKey,
  getGetCarePlanQueryKey,
  getListJanazahsQueryKey,
  getGetJanazahSummaryQueryKey,
} from "@workspace/api-client-react";
import { Card, Pill, Button, Divider, Skeleton, ErrorState, linkBtn } from "@/components/ui-kit";
import { StatusPill, QuorumBar, RsvpButton, PrayerCompleted } from "@/components/janazah-bits";
import { FatihahGuide } from "@/components/fatihah-guide";
import { useRequireAuth, useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { salahLabel, isPrayerCompleted, clockTime, dayLabel, relativeToNow, mapsDirections, absoluteUrl, errorText, inr } from "@/lib/format";

function CarePlanStrip({ planId }: { planId: string }) {
  const p = useGetCarePlan(planId, { query: { enabled: !!planId, queryKey: getGetCarePlanQueryKey(planId) } });
  if (p.isLoading) return <Skeleton className="h-28 w-full rounded-2xl" />;
  if (!p.data) return null;
  const plan = p.data;
  const pct = Math.min(100, Math.round((plan.committedAmountInr / Math.max(1, plan.goalAmountInr)) * 100));
  return (
    <Card accent="brass" data-testid="card-linked-care-plan">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-warn">Sole-Breadwinner Care Plan</span>
        <span className="num text-[14px] font-semibold text-ink">{plan.anonymousCode}</span>
      </div>
      <p className="mt-2 text-[15px] text-ink">{plan.householdSummary}</p>
      <p className="mt-1 text-[13px] text-ink-muted">Vouched by {plan.trustOrMasjidLabel} · {plan.zoneName}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full border border-line bg-canvas">
        <div className="h-full origin-left bg-brass" style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
      <p className="num mt-1 text-[12px] text-ink-muted">{inr(plan.committedAmountInr)} of {inr(plan.goalAmountInr)} / month committed</p>
      <Link href={`/care?plan=${plan.id}`} className={`${linkBtn.primary} mt-3 w-full`} data-testid="link-claim-slot">
        Claim a monthly slot
      </Link>
    </Card>
  );
}

export default function JanazahDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { user, isZoneRep } = useSession();
  const requireAuth = useRequireAuth();
  const q = useGetJanazah(id, { query: { enabled: !!id, queryKey: getGetJanazahQueryKey(id) } });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getGetJanazahQueryKey(id) });
    qc.invalidateQueries({ queryKey: getListJanazahsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetJanazahSummaryQueryKey() });
  };
  const confirm = useConfirmJanazah({
    mutation: { onSuccess: () => { invalidate(); toast({ title: "Thank you. Your confirmation is recorded." }); }, onError: (e) => toast({ title: errorText(e) }) },
  });
  const verify = useVerifyJanazahAsMosque({
    mutation: { onSuccess: () => { invalidate(); toast({ title: "Marked as mosque verified." }); }, onError: (e) => toast({ title: errorText(e) }) },
  });

  if (q.isLoading)
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-60 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
    );
  if (q.isError || !q.data)
    return (
      <div className="space-y-3">
        <ErrorState message="This notice may have been removed, or the link is incomplete." onRetry={() => q.refetch()} />
        <Link href="/" className={`${linkBtn.secondary} w-full`}>Back to Janazah Radar</Link>
      </div>
    );

  const j = q.data;
  const shareUrl = absoluteUrl(`/janazah/${j.id}`);
  const noticeText = `Janazah prayer for ${j.deceasedName}\n${j.mosqueName}, ${j.locality}\n${salahLabel(j)} · ${dayLabel(j.prayerTimeIso)} ${clockTime(j.prayerTimeIso)}`;
  const msg = `${noticeText}\n${shareUrl}`;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const shareNotice = async () => {
    if (canShare) {
      try { await navigator.share({ title: `Janazah prayer for ${j.deceasedName}`, text: noticeText, url: shareUrl }); } catch { /* closed the share sheet */ }
      return;
    }
    try { await navigator.clipboard.writeText(msg); setCopied(true); setTimeout(() => setCopied(false), 2200); toast({ title: "Notice copied. Paste it into any chat or group." }); }
    catch { toast({ title: "Copy this link to share the notice", description: shareUrl }); }
  };
  const confirmDisabled = j.viewerIsCreator || j.viewerHasConfirmed || confirm.isPending;

  return (
    <div className="space-y-3">
      <Link href="/" className="-ml-2 inline-flex min-h-11 items-center gap-1 px-2 text-[14px] font-semibold text-ink-muted" data-testid="link-back">
        <ArrowLeft size={17} /> Radar
      </Link>

      <Card className="rise">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill j={j} />
          {j.isDemoPinned && <Pill tone="neutral">Demo Notice</Pill>}
        </div>
        <p className="mt-3 text-[13px] text-ink-muted">Janazah prayer for</p>
        <h1 className="font-display text-[34px] leading-[1.1] text-ink" data-testid="text-deceased-name">{j.deceasedName}</h1>
        {j.status === "mosque_verified" && j.verifiedByLabel && (
          <p className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-ok"><BadgeCheck size={14} /> Verified by {j.verifiedByLabel}</p>
        )}
        <Divider />
        <div className="num flex items-baseline gap-2">
          <span className="text-[30px] font-semibold leading-none text-ink" data-testid="text-prayer-time">{clockTime(j.prayerTimeIso)}</span>
          <span className="text-[13px] text-ink-muted">{dayLabel(j.prayerTimeIso)} · {relativeToNow(j.prayerTimeIso)}</span>
        </div>
        <p className="mt-1 text-[14px] text-ink">{salahLabel(j)}</p>
        <p className="mt-2 flex items-start gap-1.5 text-[15px] text-ink"><MapPin size={16} className="mt-0.5 shrink-0 text-emerald" />{j.mosqueName}, {j.locality}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={mapsDirections(j.lat, j.lng)} target="_blank" rel="noreferrer" className={linkBtn.secondary} data-testid="link-directions">
            <Navigation size={16} /> Directions
          </a>
          <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className={linkBtn.secondary} data-testid="link-whatsapp">
            <MessageCircle size={16} /> WhatsApp
          </a>
          <button type="button" onClick={shareNotice} className={`${linkBtn.secondary} col-span-2`} data-testid="button-share">
            {canShare ? <><Share2 size={16} /> Share notice</> : copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy notice</>}
          </button>
        </div>
        <Divider />
        <QuorumBar count={j.attendingCount} />
        {isPrayerCompleted(j) ? <PrayerCompleted j={j} className="mt-3 w-full" /> : <RsvpButton j={j} className="mt-3 w-full" />}
      </Card>

      {j.status === "mosque_verified" ? (
        <Card data-testid="card-verified-provenance">
          <p className="flex items-center gap-1.5 text-[15px] font-semibold text-ok"><BadgeCheck size={17} /> Verified by {j.verifiedByLabel ?? "the mosque"}</p>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            The mosque has verified this notice directly, so neighbor confirmations are no longer needed.
          </p>
        </Card>
      ) : (
      <Card>
        <p className="text-[15px] font-semibold text-ink">Help keep notices truthful</p>
        <p className="mt-0.5 text-[13px] text-ink-muted">
          Two neighbors confirming moves a notice from reported to confirmed. <span className="num">{j.confirmationsCount}</span> so far.
        </p>
        <div className="mt-3 grid gap-2">
          <Button
            variant="secondary"
            disabled={!!user && confirmDisabled}
            onClick={() => requireAuth(() => confirm.mutate({ id: j.id }))}
            data-testid="button-confirm"
          >
            {j.viewerHasConfirmed ? "You confirmed this notice" : j.viewerIsCreator ? "You posted this notice" : "I confirm this is true"}
          </Button>
          {isZoneRep ? (
            <Button
              disabled={verify.isPending}
              onClick={() => verify.mutate({ id: j.id })}
              data-testid="button-mosque-verify"
            >
              <BadgeCheck size={17} /> Mosque Verify
            </Button>
          ) : (
            <p className="flex items-center gap-1.5 text-[12px] text-ink-muted" data-testid="text-verify-locked">
              <Lock size={13} /> Mosque verification is done by Zone Reps.
            </p>
          )}
        </div>
      </Card>
      )}

      {j.linkedCarePlanId && <CarePlanStrip planId={j.linkedCarePlanId} />}

      <FatihahGuide />
    </div>
  );
}
