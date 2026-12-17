"use client";

import { useLanguage } from "@/contexts/language-context";
import { Panel, PanelHeader } from "@/components/shared/panel";
import { EmptyChart } from "@/components/dashboard/revenue-chart";

interface CategoryChartProps {
  data: { name: string; count: number }[];
}

/** Ranked bar list: easier to scan than a donut, and labels sit on the data. */
export function CategoryChart({ data }: CategoryChartProps) {
  const { t } = useLanguage();
  const rows = [...data].sort((a, b) => b.count - a.count);
  const total = rows.reduce((s, d) => s + d.count, 0);
  const max = rows[0]?.count ?? 0;

  return (
    <Panel className="h-full">
      <PanelHeader title={t.dashboard.categoryChart} meta={total > 0 ? <span className="tabular-nums">{total}</span> : undefined} />
      {rows.length === 0 || total === 0 ? (
        <div className="px-2 pt-2 pb-3">
          <EmptyChart title={t.dashboard.noCategoriesTitle} body={t.dashboard.noCategoriesBody} />
        </div>
      ) : (
        <ul className="space-y-3.5 px-5 pt-4 pb-5">
          {rows.slice(0, 7).map((row, i) => (
            <li key={row.name}>
              <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                <span className="truncate">{row.name}</span>
                <span className="flex-shrink-0 text-muted-foreground tabular-nums">
                  {row.count}
                  <span className="ml-2 inline-block w-9 text-right text-xs">{Math.round((row.count / total) * 100)}%</span>
                </span>
              </div>
              <div
                className={i === 0 ? "mt-1.5 h-1.5 rounded-full bg-brand" : "mt-1.5 h-1.5 rounded-full bg-foreground/20"}
                style={{ width: `${Math.max(4, (row.count / max) * 100)}%` }}
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
