import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, User } from "lucide-react";
import { useLogin, useSignup, getGetCurrentSessionQueryKey } from "@workspace/api-client-react";
import { Card, Button, Field, TextInput, Segmented, Divider } from "@/components/ui-kit";
import { errorText } from "@/lib/format";

const DEMO_PASSWORD = "BuildGood2026!";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const next = (() => {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && n.startsWith("/") && !n.startsWith("/login") ? n : "/";
  })();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [label, setLabel] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const onSuccess = () => {
    qc.invalidateQueries();
    qc.invalidateQueries({ queryKey: getGetCurrentSessionQueryKey() });
    setLocation(next);
  };
  const login = useLogin({ mutation: { onSuccess, onError: (e) => setErr(errorText(e, "Email or password is incorrect.")) } });
  const signup = useSignup({ mutation: { onSuccess, onError: (e) => setErr(errorText(e)) } });
  const busy = login.isPending || signup.isPending;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (mode === "in") login.mutate({ data: { email: email.trim(), password } });
    else {
      if (password.length < 8) return setErr("Password must be at least 8 characters.");
      signup.mutate({ data: { email: email.trim(), password, ...(label.trim() ? { displayLabel: label.trim() } : {}) } });
    }
  };
  const demo = (who: "judge" | "member") => {
    setErr(null);
    login.mutate({ data: { email: `${who}@demo.app`, password: DEMO_PASSWORD } });
  };

  return (
    <div className="mx-auto min-h-[100dvh] max-w-[440px] px-4 pb-10 pt-6">
      <Link href="/" className="-ml-2 mb-2 inline-flex min-h-11 items-center px-2 text-[14px] font-semibold text-ink-muted hover:text-ink" data-testid="link-back-mahalla">
        ← Back to Mahalla
      </Link>
      <br />
      <Link href={next} className="inline-flex min-h-11 items-center gap-2" data-testid="link-back-home">
        <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden>
          <path d="M6 28V15a10 10 0 0 1 20 0v13" fill="none" stroke="var(--brand-primary)" strokeWidth="2.4" />
          <path d="M4 28h24" stroke="var(--accent-brass)" strokeWidth="2.4" />
        </svg>
        <span className="font-display text-[22px] text-ink">Mahalla</span>
      </Link>
      <h1 className="font-display mt-8 text-[32px] leading-[1.1] text-ink">The neighborhood stays after the Janazah.</h1>
      <p className="mt-2 text-[15px] text-ink-muted">Sign in to post a notice, confirm one, or claim a care slot. Browsing and RSVP never need an account.</p>

      <div className="mt-6 grid gap-2">
        <Button onClick={() => demo("judge")} disabled={busy} className="justify-start" data-testid="button-demo-judge">
          <ShieldCheck size={18} /> Demo Judge (Zone Rep)
        </Button>
        <Button variant="secondary" onClick={() => demo("member")} disabled={busy} className="justify-start" data-testid="button-demo-member">
          <User size={18} /> Demo Member
        </Button>
      </div>

      <div className="my-5 flex items-center gap-3 text-[12px] text-ink-muted">
        <Divider className="my-0 flex-1" /> or with email <Divider className="my-0 flex-1" />
      </div>

      <Card>
        <Segmented value={mode} onChange={(m) => { setMode(m); setErr(null); }} testId="tab-auth" options={[{ value: "in", label: "Sign in" }, { value: "up", label: "Create account" }]} />
        <form onSubmit={submit} className="mt-4 space-y-3">
          <Field label="Email"><TextInput type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="input-email" /></Field>
          <Field label="Password" hint={mode === "up" ? "At least 8 characters." : undefined}>
            <TextInput type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} required value={password} onChange={(e) => setPassword(e.target.value)} data-testid="input-password" />
          </Field>
          {mode === "up" && (
            <Field label="Display name (optional)" hint="Shown only to you and zone reps.">
              <TextInput value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} data-testid="input-display-label" />
            </Field>
          )}
          {err && <p className="rounded-lg bg-warn-bg px-3 py-2 text-[14px] font-medium text-warn" data-testid="text-auth-error">{err}</p>}
          <Button type="submit" className="w-full" disabled={busy} data-testid="button-submit-auth">
            {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
