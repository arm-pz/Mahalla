import { Link } from "wouter";
import { linkBtn } from "@/components/ui-kit";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <div className="num text-[13px] font-semibold text-ink-muted">404</div>
      <div className="mx-auto my-4 h-px w-12 bg-brass" />
      <h1 className="font-display text-[28px] text-ink">This page is not on the noticeboard</h1>
      <p className="mx-auto mt-2 max-w-[32ch] text-[15px] text-ink-muted">The link may be incomplete, or the notice was removed.</p>
      <Link href="/" className={`${linkBtn.primary} mt-6`} data-testid="link-home-404">Back to Janazah Radar</Link>
    </div>
  );
}
