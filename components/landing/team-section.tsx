"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { cn } from "@/lib/utils";

/**
 * Landing "team" section: how people join an organization. Mirrors the real
 * flow: owner/admin shares the invite code from Team, the teammate enters it
 * at /join and starts as staff (see app/api/invite and app/actions/auth.ts).
 */

const MEMBERS: { name: string; initials: string; role: "owner" | "admin" | "staff" }[] = [
  { name: "Nino Beridze", initials: "NB", role: "owner" },
  { name: "Giorgi Kapanadze", initials: "GK", role: "admin" },
  { name: "Luka Jgenti", initials: "LJ", role: "staff" },
  { name: "Ana Gelashvili", initials: "AG", role: "staff" },
];

// Same shape the API issues: 5 random bytes as 10 hex characters.
const newCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(16).padStart(2, "0")).join("");

export function TeamSection() {
  const { t } = useLanguage();
  const tm = t.landing.team;
  const f = t.landing.features;
  const [code, setCode] = useState("a3f9c21b7e");
  const [copied, setCopied] = useState(false);

  const roles = {
    owner: { name: f.owner, desc: f.ownerDesc },
    admin: { name: f.admin, desc: f.adminDesc },
    staff: { name: f.staff, desc: f.staffDesc },
  };
  const steps = [tm.step1, tm.step2, tm.step3];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the code stays visible to copy by hand */
    }
  };

  return (
    <section id="team" aria-labelledby="team-title" className="scroll-mt-20 border-t bg-muted/40">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:py-28">
        <div className="q-reveal">
          <h2 id="team-title" className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            {tm.title}
          </h2>
          <p className="mt-4 max-w-[52ch] text-muted-foreground">{tm.body}</p>

          <ol className="mt-8 space-y-4">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md border bg-card font-mono text-xs font-medium">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-[0.9375rem]">{s}</span>
              </li>
            ))}
          </ol>

          <p className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <GoogleMark />
              {tm.google}
            </span>
            <span>{tm.proNote}</span>
          </p>
        </div>

        {/* The Team screen: invite code on top, members with their role below */}
        <div className="q-reveal overflow-hidden rounded-xl border bg-card shadow-float">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
            <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.nav.team}</h3>
            <span className="text-xs text-muted-foreground">{t.landing.tour.sample}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-b bg-brand/8 px-4 py-4 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{tm.codeLabel}</p>
              <p className="mt-1 font-mono text-xl font-medium tracking-[0.08em] tabular-nums" aria-live="polite">
                {code}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copy}
                aria-label={tm.copy}
                className="inline-flex size-9 items-center justify-center rounded-lg border bg-card transition-colors duration-150 hover:bg-accent outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px cursor-pointer"
              >
                {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
              </button>
              <button
                type="button"
                onClick={() => setCode(newCode())}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-[0.8125rem] font-medium transition-colors duration-150 hover:bg-accent outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                {tm.newCode}
              </button>
            </div>
          </div>

          <ul>
            {MEMBERS.map((m) => (
              <li key={m.name} className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0 sm:px-5">
                <span
                  aria-hidden
                  className={cn(
                    "flex size-8 flex-shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-semibold",
                    m.role === "owner" ? "bg-foreground text-background" : "bg-muted text-foreground"
                  )}
                >
                  {m.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{roles[m.role].desc}</p>
                </div>
                <span
                  className={cn(
                    "inline-flex h-6 items-center rounded-md px-2 text-xs font-medium",
                    m.role === "owner" ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {roles[m.role].name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.97 10.97 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}
