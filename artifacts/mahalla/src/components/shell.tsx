import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpenCheck, HandHeart, LogOut, MoonStar } from "lucide-react";
import { useLogout, getGetCurrentSessionQueryKey, getListMyCommitmentsQueryKey } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/format";

const TABS = [
  { href: "/", label: "Janazah", icon: MoonStar, match: (l: string) => l === "/" || l.startsWith("/janazah") },
  { href: "/care", label: "Care & Fitr", icon: HandHeart, match: (l: string) => l.startsWith("/care") },
  { href: "/ledger", label: "Ledger", icon: BookOpenCheck, match: (l: string) => l.startsWith("/ledger") },
];

function TopBar() {
  const { user, isZoneRep } = useSession();
  const [location] = useLocation();
  const qc = useQueryClient();
  const logout = useLogout({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCurrentSessionQueryKey() });
        qc.removeQueries({ queryKey: getListMyCommitmentsQueryKey() });
        qc.invalidateQueries();
      },
    },
  });
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas">
      <div className="mx-auto flex h-14 max-w-[560px] items-center justify-between px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2" data-testid="link-home">
          <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden>
            <path d="M6 28V15a10 10 0 0 1 20 0v13" fill="none" stroke="var(--brand-primary)" strokeWidth="2.4" />
            <path d="M4 28h24" stroke="var(--accent-brass)" strokeWidth="2.4" />
          </svg>
          <span className="font-display text-[21px] leading-none text-ink">Mahalla</span>
        </Link>
        {user ? (
          <div className="flex items-center gap-1">
            <div className="text-right leading-tight">
              <div className="max-w-[140px] truncate text-[13px] font-semibold text-ink" data-testid="text-user-label">{user.displayLabel}</div>
              <div className="text-[11px] text-ink-muted">{isZoneRep ? `Zone Rep${user.zoneName ? ` · ${user.zoneName}` : ""}` : "Member"}</div>
            </div>
            <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface"
              aria-label="Sign out"
              data-testid="button-logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <Link
            href={`/login?next=${encodeURIComponent(location)}`}
            className="flex min-h-11 items-center rounded-lg px-3 text-[14px] font-semibold text-emerald"
            data-testid="link-login"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}

function BottomNav() {
  const [location] = useLocation();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]" aria-label="Primary">
      <div className="mx-auto grid max-w-[560px] grid-cols-3">
        {TABS.map((t) => {
          const active = t.match(location);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              data-testid={`tab-${t.label.split(" ")[0].toLowerCase()}`}
              aria-current={active ? "page" : undefined}
              className={cn("relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[12px] font-semibold", active ? "text-emerald" : "text-ink-muted")}
            >
              {active && <span className="absolute inset-x-8 top-0 h-[2px] rounded-full bg-emerald" />}
              <Icon size={21} strokeWidth={active ? 2.3 : 1.8} />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  if (location.startsWith("/login")) return <>{children}</>;
  return (
    <div className="min-h-[100dvh]">
      <TopBar />
      <main className="mx-auto max-w-[560px] px-4 pb-28 pt-4">{children}</main>
      <BottomNav />
    </div>
  );
}
