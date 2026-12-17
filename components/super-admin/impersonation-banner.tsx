"use client";

import { ShieldCheck, AlertTriangle } from "lucide-react";
import { exitImpersonation } from "@/app/actions/super-admin-auth";

interface ImpersonationBannerProps {
  orgName: string;
  isSelf?: boolean;
}

export function ImpersonationBanner({ orgName, isSelf = false }: ImpersonationBannerProps) {
  if (isSelf) {
    return (
      <div role="status" className="flex items-center justify-between gap-3 bg-foreground px-4 py-2 text-[0.8125rem] text-background sm:px-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 flex-shrink-0" />
          <span>Viewing as tenant: <strong>{orgName}</strong></span>
        </div>
        <form action={exitImpersonation}>
          <button
            type="submit"
            className="rounded-md bg-background/15 px-3 py-1 text-xs font-medium hover:bg-background/25 transition-colors cursor-pointer"
          >
            Back to super admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div role="alert" className="flex items-center justify-between gap-3 bg-brand px-4 py-2 text-[0.8125rem] text-brand-foreground sm:px-6">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        <span>Impersonating <strong>{orgName}</strong>. Super admin session is active.</span>
      </div>
      <form action={exitImpersonation}>
        <button
          type="submit"
          className="rounded-md bg-brand-foreground/15 px-3 py-1 text-xs font-medium hover:bg-brand-foreground/25 transition-colors cursor-pointer"
        >
          Exit impersonation
        </button>
      </form>
    </div>
  );
}
