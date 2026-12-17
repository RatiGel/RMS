import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

type KpiColor = "indigo" | "blue" | "green" | "red" | "orange" | "purple";

interface KpiCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  /** Kept for API compatibility. Cells are neutral; meaning lives in `changeType`. */
  color?: KpiColor;
}

/**
 * One bordered strip, cells split by hairlines. Use instead of a grid of
 * floating cards: KPIs read as one instrument panel.
 */
export function KpiStrip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        // gap-px over a border-colored background draws hairlines at every breakpoint
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border xl:grid-cols-4 [&>*]:bg-card",
        className
      )}
    >
      {children}
    </div>
  );
}

export function KpiCard({ title, value, change, changeType = "neutral", icon: Icon }: KpiCardProps) {
  const Trend = changeType === "positive" ? ArrowUpRight : changeType === "negative" ? ArrowDownRight : null;
  return (
    <div className="min-w-0 px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        {/* Two cells per row on phones: let long (Georgian) titles wrap, reserve two lines so values stay aligned */}
        <p className="line-clamp-2 min-h-[2lh] text-[0.8125rem] leading-snug font-medium text-muted-foreground sm:line-clamp-1 sm:min-h-0">{title}</p>
        <Icon aria-hidden className="mt-px hidden size-4 flex-shrink-0 text-muted-foreground/70 sm:block" />
      </div>
      <p className="mt-2 text-2xl leading-none sm:text-[1.75rem] font-semibold tracking-[-0.025em] tabular-nums">{value}</p>
      {change && (
        <p
          className={cn("mt-2 flex items-start gap-1 text-xs sm:items-center", {
            "text-success": changeType === "positive",
            "text-destructive": changeType === "negative",
            "text-muted-foreground": changeType === "neutral",
          })}
        >
          {Trend && <Trend aria-hidden className="mt-px size-3.5 flex-shrink-0 sm:mt-0" />}
          <span className="line-clamp-2 sm:line-clamp-1">{change}</span>
        </p>
      )}
    </div>
  );
}
