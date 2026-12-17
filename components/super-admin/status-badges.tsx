"use client";

import { StatusPill, StatusTone } from "@/components/shared/status-badge";

const planTone: Record<string, StatusTone> = { pro: "brand", starter: "info", trial: "neutral" };
const statusTone: Record<string, StatusTone> = { active: "success", suspended: "danger", inactive: "neutral" };

export function PlanBadge({ plan }: { plan: string }) {
  return <StatusPill tone={planTone[plan] ?? "neutral"} className="capitalize">{plan}</StatusPill>;
}

export function StatusBadge({ status }: { status: string }) {
  return <StatusPill tone={statusTone[status] ?? "neutral"} className="capitalize">{status}</StatusPill>;
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex h-6 items-center rounded-md border px-2 text-xs font-medium text-muted-foreground capitalize">
      {role}
    </span>
  );
}
