"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";
import { formatMonthShort } from "@/lib/i18n/dates";
import { Panel, PanelHeader } from "@/components/shared/panel";

interface RevenueChartProps {
  data: { month: string; revenue: number }[];
}

export const chartTooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: "1px solid var(--color-border)",
  background: "var(--color-popover)",
  color: "var(--color-popover-foreground)",
  boxShadow: "var(--shadow-float-value)",
  padding: "8px 10px",
};

export function RevenueChart({ data }: RevenueChartProps) {
  const { t, locale } = useLanguage();
  const { formatCurrency, currencySymbol, currency } = useCurrency();
  // Compact axis labels follow the same symbol placement as formatCurrency: "$10k" / "10k ₾"
  const tick = (v: number) => {
    const n = v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : String(v);
    return currency === "GEL" ? `${n} ${currencySymbol}` : `${currencySymbol}${n}`;
  };
  const hasData = data.length > 0 && data.some((d) => d.revenue > 0);
  const total = data.reduce((s, d) => s + d.revenue, 0);

  return (
    <Panel className="h-full">
      <PanelHeader
        title={t.dashboard.revenueChart}
        meta={hasData ? <span className="tabular-nums">{formatCurrency(total)}</span> : undefined}
      />
      <div className="px-2 pt-2 pb-3">
        {hasData ? (
          <ResponsiveContainer width="100%" height={248}>
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                dy={6}
                tickFormatter={(m: string) => formatMonthShort(m, locale)}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={tick}
              />
              <Tooltip
                cursor={{ stroke: "var(--color-muted-foreground)", strokeWidth: 1, strokeDasharray: "3 3" }}
                formatter={(value) => [formatCurrency(Number(value)), t.dashboard.monthlyRevenue]}
                labelFormatter={(m) => formatMonthShort(String(m), locale)}
                contentStyle={chartTooltipStyle}
                labelStyle={{ fontWeight: 600, marginBottom: 2 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--color-brand)"
                strokeWidth={2}
                fill="var(--color-brand)"
                fillOpacity={0.1}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--color-card)", fill: "var(--color-brand)" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart title={t.dashboard.noRevenueTitle} body={t.dashboard.noRevenueBody} />
        )}
      </div>
    </Panel>
  );
}

export function EmptyChart({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-[248px] flex-col items-center justify-center gap-1 px-6 text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="max-w-[260px] text-[0.8125rem] text-muted-foreground">{body}</p>
    </div>
  );
}
