"use client";

import { AssetStatus, BookingStatus, InvoiceStatus } from "@/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/language-context";

/**
 * Semantic tones from design-system/MASTER.md. Color is always paired with a
 * text label; the leading dot is the one place dots are allowed, since it
 * carries real state.
 */
export type StatusTone = "success" | "brand" | "info" | "warning" | "danger" | "neutral";

const toneClass: Record<StatusTone, { pill: string; dot: string }> = {
  success: { pill: "bg-success/10 text-success", dot: "bg-success" },
  brand: { pill: "bg-brand/14 text-brand-ink", dot: "bg-brand" },
  info: { pill: "bg-info/10 text-info", dot: "bg-info" },
  warning: { pill: "bg-warning/14 text-warning-ink", dot: "bg-warning" },
  danger: { pill: "bg-destructive/10 text-destructive", dot: "bg-destructive" },
  neutral: { pill: "bg-muted text-muted-foreground", dot: "bg-muted-foreground/60" },
};

export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  const t = toneClass[tone];
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap",
        t.pill,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", t.dot)} />
      {children}
    </span>
  );
}

export const assetTone: Record<AssetStatus, StatusTone> = {
  available: "success",
  rented: "brand",
  maintenance: "warning",
  retired: "neutral",
};

export const bookingTone: Record<BookingStatus, StatusTone> = {
  draft: "neutral",
  confirmed: "info",
  active: "brand",
  returned: "success",
  cancelled: "danger",
};

export const invoiceTone: Record<InvoiceStatus, StatusTone> = {
  unpaid: "warning",
  partial: "info",
  paid: "success",
  overdue: "danger",
};

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const { t } = useLanguage();
  return <StatusPill tone={assetTone[status]}>{t.status.asset[status]}</StatusPill>;
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { t } = useLanguage();
  return <StatusPill tone={bookingTone[status]}>{t.status.booking[status]}</StatusPill>;
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { t } = useLanguage();
  return <StatusPill tone={invoiceTone[status]}>{t.status.invoice[status]}</StatusPill>;
}
