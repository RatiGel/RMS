"use client";

import { useIsClient } from "@/hooks/use-client-state";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/language-context";
import { formatWeekdayShort } from "@/lib/i18n/dates";
import type { BookingStatus } from "@/types";

/**
 * Hero visual: a working miniature of the app's booking timeline view, built
 * from the same status tones. Not a screenshot; sample data is illustrative.
 */

const DAYS = 14;
const TODAY_INDEX = 3;

type Bar = { start: number; len: number; status: BookingStatus; who: string };

const ROWS: { asset: string; bars: Bar[] }[] = [
  {
    asset: "Sony FX6 kit",
    bars: [
      { start: 0, len: 2, status: "returned", who: "Nino Beridze" },
      { start: 2, len: 4, status: "active", who: "Studio Lomi" },
      { start: 8, len: 3, status: "confirmed", who: "Kino Kartuli" },
    ],
  },
  {
    asset: "DJI Ronin 4D",
    bars: [
      { start: 1, len: 5, status: "active", who: "Giorgi Kapanadze" },
      { start: 9, len: 4, status: "confirmed", who: "Mariam Tsereteli" },
    ],
  },
  {
    asset: "Aputure 600d pair",
    bars: [
      { start: 0, len: 1, status: "returned", who: "Luka J." },
      { start: 5, len: 3, status: "confirmed", who: "Studio Lomi" },
      { start: 10, len: 3, status: "draft", who: "Ana Gelashvili" },
    ],
  },
  {
    asset: "Canon CN-E lens set",
    bars: [
      { start: 3, len: 6, status: "active", who: "Kino Kartuli" },
      { start: 11, len: 3, status: "confirmed", who: "Nino Beridze" },
    ],
  },
  {
    asset: "Sennheiser MKH 416",
    bars: [
      { start: 0, len: 2, status: "returned", who: "Dato Abashidze" },
      { start: 6, len: 2, status: "draft", who: "Giorgi K." },
      { start: 9, len: 5, status: "confirmed", who: "Tamar Lomidze" },
    ],
  },
];

export const barTone: Record<BookingStatus, string> = {
  draft: "bg-muted text-muted-foreground border-l-muted-foreground/50",
  confirmed: "bg-info/12 text-foreground border-l-info",
  active: "bg-brand/18 text-foreground border-l-brand",
  returned: "bg-success/12 text-foreground border-l-success",
  cancelled: "bg-destructive/10 text-destructive border-l-destructive",
};
const swatch: Record<BookingStatus, string> = {
  draft: "bg-muted-foreground/50",
  confirmed: "bg-info",
  active: "bg-brand",
  returned: "bg-success",
  cancelled: "bg-destructive",
};

export function AvailabilityBoard({ className }: { className?: string }) {
  const { t, locale } = useLanguage();
  const b = t.landing.board;

  // Dates are client-only so the "today" column matches the visitor's clock.
  const isClient = useIsClient();
  let start: Date | null = null;
  if (isClient) {
    start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - TODAY_INDEX);
  }

  const days = Array.from({ length: DAYS }, (_, i) => {
    if (!start) return { wd: " ", num: " " };
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      wd: formatWeekdayShort(d, locale),
      num: String(d.getDate()),
    };
  });

  const col = 100 / DAYS;

  return (
    <figure className={cn("overflow-hidden rounded-xl border bg-card", className)}>
      <div className="overflow-x-auto">
      <div role="img" aria-label={b.label} className="relative min-w-[560px]">
        {/* Today column highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 z-0 bg-brand/8"
          style={{ left: `calc(7.5rem + (100% - 7.5rem) * ${TODAY_INDEX / DAYS})`, width: `calc((100% - 7.5rem) * ${1 / DAYS})` }}
        />

        {/* Day header */}
        <div className="relative z-10 flex border-b">
          <div className="flex w-[7.5rem] flex-shrink-0 items-end border-r px-3 pb-2 text-xs font-medium text-muted-foreground">
            {b.asset}
          </div>
          <div className="flex flex-1">
            {days.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-0.5 py-2">
                <span className="text-[0.625rem] text-muted-foreground uppercase">{d.wd}</span>
                <span
                  className={cn(
                    "flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[0.6875rem] font-medium tabular-nums",
                    i === TODAY_INDEX ? "bg-brand text-brand-foreground" : "text-foreground/80"
                  )}
                >
                  {d.num}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Asset rows */}
        {ROWS.map((row, r) => (
          <div key={row.asset} className="relative z-10 flex border-b last:border-b-0">
            <div className="w-[7.5rem] flex-shrink-0 truncate border-r px-3 py-3.5 text-xs font-medium" title={row.asset}>
              {row.asset}
            </div>
            <div className="relative h-12 flex-1">
              {row.bars.map((bar, i) => (
                <div
                  key={i}
                  className={cn(
                    "q-grow absolute top-2.5 flex h-7 items-center truncate rounded-[4px] border-l-[3px] px-1.5 text-[0.6875rem] leading-none font-medium",
                    barTone[bar.status]
                  )}
                  style={
                    {
                      left: `calc(${bar.start * col}% + 2px)`,
                      width: `calc(${bar.len * col}% - 4px)`,
                      "--d": `${250 + r * 90 + i * 60}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span className="truncate">{bar.who}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      </div>

      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
        {(["active", "confirmed", "returned", "draft"] as BookingStatus[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-2 rounded-[2px]", swatch[s])} />
            {t.status.booking[s]}
          </span>
        ))}
        <span className="ml-auto inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-[2px] bg-brand/40" />
          {b.today}
        </span>
      </figcaption>
    </figure>
  );
}
