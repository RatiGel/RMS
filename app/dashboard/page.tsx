"use client";

import { Package, CalendarDays, Wallet, AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { KpiCard, KpiStrip } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentBookings } from "@/components/dashboard/recent-bookings";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";
import { formatLongDate } from "@/lib/i18n/dates";
import { useSession } from "@/contexts/session-context";
import type { DashboardStats } from "@/types";
import { fetchJson } from "@/lib/fetch-json";
import { ErrorState } from "@/components/shared/panel";

export default function DashboardPage() {
  const { t, locale } = useLanguage();
  const { formatCurrency } = useCurrency();
  const session = useSession();

  const { data: stats, isError, refetch } = useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: () => fetchJson<DashboardStats>("/api/dashboard"),
  });

  if (isError) {
    return (
      <ErrorState
        title={t.common.loadErrorTitle}
        body={t.common.loadErrorBody}
        retryLabel={t.common.retry}
        onRetry={() => refetch()}
      />
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-[108px] w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-[320px] rounded-xl lg:col-span-2" />
          <Skeleton className="h-[320px] rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const firstName = session?.name?.split(" ")[0] ?? "there";

  // Month-over-month revenue delta, derived from existing series (no extra API field).
  const series = stats.revenueByMonth;
  const last = series.at(-1)?.revenue ?? 0;
  const prev = series.at(-2)?.revenue ?? 0;
  const revPct = prev > 0 ? Math.round(((last - prev) / prev) * 100) : null;
  const revChange = revPct === null ? undefined : `${revPct >= 0 ? "+" : ""}${revPct}% ${t.dashboard.vsLastMonth}`;

  const today = formatLongDate(new Date(), locale);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] sm:text-2xl">
          {t.dashboard.welcomeBack.replace("{name}", firstName)}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground first-letter:uppercase">{today}</p>
      </div>

      <KpiStrip>
        <KpiCard
          title={t.dashboard.totalAssets}
          value={stats.totalAssets.toString()}
          change={t.dashboard.categoriesCount.replace("{n}", String(stats.assetsByCategory.length))}
          changeType="neutral"
          icon={Package}
        />
        <KpiCard
          title={t.dashboard.activeBookings}
          value={stats.activeBookings.toString()}
          icon={CalendarDays}
        />
        <KpiCard
          title={t.dashboard.monthlyRevenue}
          value={formatCurrency(stats.monthlyRevenue)}
          change={revChange}
          changeType={revPct === null ? "neutral" : revPct >= 0 ? "positive" : "negative"}
          icon={Wallet}
        />
        <KpiCard
          title={t.dashboard.overdueInvoices}
          value={stats.overdueInvoices.toString()}
          change={stats.overdueInvoices > 0 ? t.dashboard.requiresAction.replace("{n}", stats.overdueInvoices.toString()) : t.dashboard.allClear}
          changeType={stats.overdueInvoices > 0 ? "negative" : "neutral"}
          icon={AlertTriangle}
        />
      </KpiStrip>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart data={stats.revenueByMonth} />
        </div>
        <CategoryChart data={stats.assetsByCategory} />
      </div>

      <RecentBookings bookings={stats.recentBookings} />
    </div>
  );
}
