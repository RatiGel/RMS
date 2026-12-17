"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  differenceInCalendarDays,
} from "date-fns";
import type { Locale as DateFnsLocale } from "date-fns";
import { ka } from "date-fns/locale/ka";
import { ru } from "date-fns/locale/ru";
import { enUS } from "date-fns/locale/en-US";
import { ChevronLeft, ChevronRight, CalendarDays, Rows3 } from "lucide-react";
import { Booking, BookingStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/shared/segmented";
import { Card, CardContent } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";
import type { Locale, Translations } from "@/lib/i18n/translations";

const dateFnsLocales: Record<Locale, DateFnsLocale> = { en: enUS, ka, ru };

type CalStrings = Translations["bookings"]["calendar"];

// Calendar bars use the same semantic tones as StatusPill (design-system/MASTER.md).
// Left edge carries the solid tone; the body stays light so names stay readable.
const statusBar: Record<BookingStatus, string> = {
  draft: "bg-muted text-muted-foreground border-l-muted-foreground/50",
  confirmed: "bg-info/12 text-foreground border-l-info",
  active: "bg-brand/16 text-foreground border-l-brand",
  returned: "bg-success/12 text-foreground border-l-success",
  cancelled: "bg-destructive/10 text-destructive border-l-destructive",
};
const statusSwatch: Record<BookingStatus, string> = {
  draft: "bg-muted-foreground/50",
  confirmed: "bg-info",
  active: "bg-brand",
  returned: "bg-success",
  cancelled: "bg-destructive",
};

type CalView = "month" | "timeline";

function parseDay(d: string): Date {
  // booking dates are "YYYY-MM-DD" — parse as local midnight, no TZ shift.
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day);
}

interface BookingCalendarProps {
  bookings: Booking[];
}

export function BookingCalendar({ bookings }: BookingCalendarProps) {
  const { t, locale } = useLanguage();
  const c = t.bookings.calendar;
  const loc = dateFnsLocales[locale];
  const [view, setView] = useState<CalView>("month");
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const [selected, setSelected] = useState<Booking | null>(null);

  // Hide cancelled.
  const visible = useMemo(
    () => bookings.filter((b) => b.status !== "cancelled"),
    [bookings]
  );

  const monthLabel = format(cursor, "LLLL yyyy", { locale: loc });

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" aria-label="Previous month" onClick={() => setCursor((c) => addMonths(c, -1))}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="w-36 text-center text-sm font-semibold tabular-nums first-letter:uppercase">{monthLabel}</span>
            <Button variant="outline" size="icon-sm" aria-label="Next month" onClick={() => setCursor((c) => addMonths(c, 1))}>
              <ChevronRight className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCursor(startOfDay(new Date()))}>
              {c.today}
            </Button>
          </div>

          <Segmented
            label={c.timeline}
            value={view}
            onChange={setView}
            options={[
              { value: "month", label: c.month, icon: CalendarDays },
              { value: "timeline", label: c.timeline, icon: Rows3 },
            ]}
          />
        </div>

        {view === "month" ? (
          <MonthView cursor={cursor} bookings={visible} onSelect={setSelected} loc={loc} c={c} />
        ) : (
          <TimelineView cursor={cursor} bookings={visible} onSelect={setSelected} c={c} />
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-4 pt-1 text-xs text-muted-foreground">
          {(["confirmed", "active", "returned", "draft"] as BookingStatus[]).map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-[2px]", statusSwatch[s])} /> <span>{t.status.booking[s]}</span>
            </span>
          ))}
        </div>
      </CardContent>

      {selected && <BookingPopover booking={selected} onClose={() => setSelected(null)} c={c} />}
    </Card>
  );
}

/* ----------------------------- Month grid ----------------------------- */

function MonthView({
  cursor,
  bookings,
  onSelect,
  loc,
  c,
}: {
  cursor: Date;
  bookings: Booking[];
  onSelect: (b: Booking) => void;
  loc: DateFnsLocale;
  c: CalStrings;
}) {
  const gridStart = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  // Weekday labels in active locale, Monday-first (matches weekStartsOn: 1).
  const weekdayLabels = days.slice(0, 7).map((d) => format(d, "EEEEEE", { locale: loc }));

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="grid grid-cols-7 border-b bg-muted/50">
        {weekdayLabels.map((d, i) => (
          <div key={i} className="px-2 py-2 text-center text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
      </div>
      <div>
        {weeks.map((week, wi) => (
          <WeekRow key={wi} week={week} cursor={cursor} bookings={bookings} onSelect={onSelect} c={c} />
        ))}
      </div>
    </div>
  );
}

const MAX_BARS = 3;

function WeekRow({
  week,
  cursor,
  bookings,
  onSelect,
  c,
}: {
  week: Date[];
  cursor: Date;
  bookings: Booking[];
  onSelect: (b: Booking) => void;
  c: CalStrings;
}) {
  const weekStart = week[0];
  const weekEnd = week[6];

  // Bookings overlapping this week, with their column span clipped to the week.
  const bars = bookings
    .map((b) => {
      const s = parseDay(b.startDate);
      const e = parseDay(b.endDate);
      if (e < weekStart || s > weekEnd) return null;
      const startCol = Math.max(0, differenceInCalendarDays(s, weekStart));
      const endCol = Math.min(6, differenceInCalendarDays(e, weekStart));
      return { booking: b, startCol, endCol };
    })
    .filter((x): x is { booking: Booking; startCol: number; endCol: number } => x !== null)
    .sort((a, b) => a.startCol - b.startCol || a.endCol - b.endCol);

  // Assign each bar to a lane (row) avoiding overlap.
  const lanes: { startCol: number; endCol: number }[][] = [];
  const placed = bars.map((bar) => {
    let lane = lanes.findIndex((l) => l.every((x) => bar.startCol > x.endCol || bar.endCol < x.startCol));
    if (lane === -1) {
      lane = lanes.length;
      lanes.push([]);
    }
    lanes[lane].push({ startCol: bar.startCol, endCol: bar.endCol });
    return { ...bar, lane };
  });

  const overflow: Record<number, number> = {};
  placed.forEach((p) => {
    if (p.lane >= MAX_BARS) {
      for (let col = p.startCol; col <= p.endCol; col++) overflow[col] = (overflow[col] ?? 0) + 1;
    }
  });

  return (
    <div className="relative grid grid-cols-7 border-b last:border-b-0" style={{ minHeight: 96 }}>
      {/* Day cells */}
      {week.map((day, di) => {
        const inMonth = isSameMonth(day, cursor);
        const today = isSameDay(day, new Date());
        return (
          <div key={di} className={cn("border-r last:border-r-0 p-1", !inMonth && "bg-muted/40")}>
            <div
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums",
                today ? "bg-brand text-brand-foreground" : inMonth ? "text-foreground" : "text-muted-foreground/60"
              )}
            >
              {format(day, "d")}
            </div>
          </div>
        );
      })}

      {/* Booking bars overlaid */}
      <div className="pointer-events-none absolute inset-0 grid grid-cols-7" style={{ paddingTop: 28 }}>
        {placed
          .filter((p) => p.lane < MAX_BARS)
          .map((p) => (
            <button
              key={p.booking.id}
              type="button"
              onClick={() => onSelect(p.booking)}
              style={{
                gridColumn: `${p.startCol + 1} / ${p.endCol + 2}`,
                gridRow: 1,
                marginTop: p.lane * 22,
              }}
              className={cn(
                "pointer-events-auto mx-0.5 truncate rounded-[4px] border-l-[3px] px-1.5 py-0.5 text-left text-[11px] font-medium leading-tight transition-[filter] hover:brightness-95 dark:hover:brightness-125 cursor-pointer",
                statusBar[p.booking.status]
              )}
              title={`${p.booking.assetName}, ${p.booking.customerName}`}
            >
              {p.booking.assetName}
            </button>
          ))}
        {/* Overflow markers */}
        {Object.entries(overflow).map(([col, n]) => (
          <span
            key={col}
            style={{ gridColumn: `${Number(col) + 1} / ${Number(col) + 2}`, gridRow: 1, marginTop: MAX_BARS * 22 }}
            className="pointer-events-none mx-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {c.moreCount.replace("{n}", String(n))}
          </span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------- Resource timeline --------------------------- */

function TimelineView({
  cursor,
  bookings,
  onSelect,
  c,
}: {
  cursor: Date;
  bookings: Booking[];
  onSelect: (b: Booking) => void;
  c: CalStrings;
}) {
  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const dayCount = days.length;

  // Group bookings by asset.
  const assets = useMemo(() => {
    const map = new Map<string, { id: string; name: string; bookings: Booking[] }>();
    bookings.forEach((b) => {
      if (!map.has(b.assetId)) map.set(b.assetId, { id: b.assetId, name: b.assetName, bookings: [] });
      map.get(b.assetId)!.bookings.push(b);
    });
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [bookings]);

  const colPct = 100 / dayCount;

  if (assets.length === 0) {
    return <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">{c.noBookingsMonth}</div>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <div className="min-w-[640px]">
        {/* Day header */}
        <div className="flex border-b bg-muted/50">
          <div className="w-40 flex-shrink-0 border-r px-3 py-2 text-xs font-medium text-muted-foreground">{c.asset}</div>
          <div className="flex flex-1">
            {days.map((d) => (
              <div
                key={d.toISOString()}
                className={cn(
                  "flex-1 py-1.5 text-center text-[10px] font-medium tabular-nums",
                  isSameDay(d, new Date()) ? "bg-brand/15 font-semibold text-foreground" : "text-muted-foreground"
                )}
              >
                {format(d, "d")}
              </div>
            ))}
          </div>
        </div>

        {/* Asset rows */}
        {assets.map((asset) => (
          <div key={asset.id} className="flex border-b last:border-b-0">
            <div className="w-40 flex-shrink-0 truncate border-r px-3 py-2.5 text-[0.8125rem] font-medium" title={asset.name}>
              {asset.name}
            </div>
            <div className="relative flex-1" style={{ minHeight: 40 }}>
              {asset.bookings.map((b) => {
                const s = parseDay(b.startDate);
                const e = parseDay(b.endDate);
                if (e < monthStart || s > monthEnd) return null;
                const startIdx = Math.max(0, differenceInCalendarDays(s, monthStart));
                const endIdx = Math.min(dayCount - 1, differenceInCalendarDays(e, monthStart));
                const left = startIdx * colPct;
                const width = (endIdx - startIdx + 1) * colPct;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelect(b)}
                    style={{ left: `${left}%`, width: `${width}%`, top: 6 }}
                    className={cn(
                      "absolute truncate rounded-[4px] border-l-[3px] px-1.5 py-1 text-left text-[11px] font-medium leading-tight transition-[filter] hover:brightness-95 dark:hover:brightness-125 cursor-pointer",
                      statusBar[b.status]
                    )}
                    title={`${b.assetName}, ${b.customerName}`}
                  >
                    {b.customerName}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Popover ------------------------------ */

function BookingPopover({ booking, onClose, c }: { booking: Booking; onClose: () => void; c: CalStrings }) {
  const { locale } = useLanguage();
  const { formatCurrency } = useCurrency();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(0.18_0.01_262/0.4)] p-4 backdrop-blur-[2px]">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={booking.assetName} className="w-full max-w-xs rounded-xl bg-popover p-5 text-popover-foreground shadow-[0_0_0_1px_color-mix(in_oklch,var(--foreground)_10%,transparent),var(--shadow-float-value)]">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight">{booking.assetName}</h3>
          <BookingStatusBadge status={booking.status} />
        </div>
        <dl className="mt-3 space-y-1.5 text-sm">
          <Row label={c.customer} value={booking.customerName} />
          <Row label={c.from} value={formatDate(booking.startDate, locale)} />
          <Row label={c.to} value={formatDate(booking.endDate, locale)} />
          <Row label={c.total} value={formatCurrency(booking.totalAmount)} />
          <Row label={c.deposit} value={formatCurrency(booking.depositAmount)} />
          {booking.notes && <Row label={c.notes} value={booking.notes} />}
        </dl>
        <Button variant="outline" size="sm" className="mt-4 w-full" onClick={onClose}>
          {c.close}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{value}</dd>
    </div>
  );
}
