import { useEffect, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

export function Card({ children, className, accent, ...rest }: { children: ReactNode; className?: string; accent?: "brass" } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={cn(
        "rounded-2xl border border-line bg-surface p-4",
        accent === "brass" && "border-t-2 border-t-brass",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Divider({ brass, className }: { brass?: boolean; className?: string }) {
  return <hr className={cn("my-3 border-0 border-t", brass ? "border-brass" : "border-line", className)} />;
}

type Tone = "ok" | "warn" | "neutral" | "brass" | "emerald";
export function Pill({ tone = "neutral", children, className, ...rest }: { tone?: Tone; children: ReactNode; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  const tones: Record<Tone, string> = {
    ok: "bg-ok-bg text-ok",
    warn: "bg-warn-bg text-warn",
    neutral: "bg-canvas text-ink border border-line",
    brass: "bg-surface text-warn border border-brass",
    emerald: "bg-emerald text-canvas",
  };
  return (
    <span {...rest} className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold leading-5", tones[tone], className)}>
      {children}
    </span>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "quiet";
export function Button({ variant = "primary", className, children, ...rest }: { variant?: BtnVariant } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const v: Record<BtnVariant, string> = {
    primary: "bg-emerald text-canvas hover:opacity-95",
    secondary: "bg-surface text-ink border border-line hover:bg-canvas",
    ghost: "text-emerald hover:bg-canvas",
    quiet: "bg-canvas text-ink border border-line",
  };
  return (
    <button
      {...rest}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition-[opacity,transform] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
        v[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

export const linkBtn = {
  primary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald px-4 text-[15px] font-semibold text-canvas",
  secondary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-[15px] font-semibold text-ink",
};

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: ReactNode; error?: string | null }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[12px] text-ink-muted">{hint}</span>}
      {error && <span className="mt-1 block text-[12px] font-medium text-warn">{error}</span>}
    </label>
  );
}

const inputCls = "w-full min-h-11 rounded-lg border border-line bg-surface px-3 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald focus:outline-none";
export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}
export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputCls, "py-2.5 min-h-[88px]", props.className)} />;
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-end justify-between gap-3">
      <div>
        {eyebrow && <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{eyebrow}</div>}
        <h2 className="font-display text-[22px] leading-tight text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-line/70", className)} />;
}

export function SkeletonCard() {
  return (
    <Card className="space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-2 w-full" />
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <Card className="text-center" data-testid="state-error">
      <p className="font-display text-lg text-ink">Could not load this right now</p>
      <p className="mt-1 text-sm text-ink-muted">{message ?? "Check your connection and try again."}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3" onClick={onRetry} data-testid="button-retry">
          Try again
        </Button>
      )}
    </Card>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-5 py-8 text-center" data-testid="state-empty">
      <div className="mx-auto mb-3 h-px w-10 bg-brass" />
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-[30ch] text-sm text-ink-muted">{body}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="sheet-up relative max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl bg-surface px-4 pb-8 pt-3 sm:rounded-2xl">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line sm:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-[22px] text-ink">{title}</h2>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas" aria-label="Close" data-testid="button-close-sheet">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Segmented<T extends string | number>({ options, value, onChange, testId }: { options: { value: NoInfer<T>; label: string }[]; value: T; onChange: (v: NoInfer<T>) => void; testId?: string }) {
  return (
    <div className="flex gap-1 rounded-lg border border-line bg-canvas p-1" role="radiogroup">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          data-testid={testId ? `${testId}-${o.value}` : undefined}
          className={cn(
            "min-h-10 flex-1 rounded-md px-2 text-[14px] font-semibold transition-colors",
            o.value === value ? "bg-surface text-emerald border border-line" : "text-ink-muted",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
