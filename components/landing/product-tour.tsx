"use client";

import { useRef, useState } from "react";
import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { enUS, ka, ru } from "date-fns/locale";
import type { Locale as DateFnsLocale } from "date-fns";
import { AlertTriangle, CalendarDays, FileText, LayoutDashboard, Package, Rows3, Search, Users } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { useCurrency } from "@/contexts/currency-context";
import { useIsClient } from "@/hooks/use-client-state";
import { StatusPill, assetTone, invoiceTone } from "@/components/shared/status-badge";
import { Segmented } from "@/components/shared/segmented";
import { AvailabilityBoard, barTone } from "@/components/landing/availability-board";
import type { Locale } from "@/lib/i18n/translations";
import type { AssetStatus, BookingStatus, Customer, InvoiceStatus } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Landing "product tour": one tab per screen of the app, each a small working
 * replica built from the same tokens and status tones. Sample data only.
 */

type TabId = "dashboard" | "inventory" | "calendar" | "customers" | "invoices";

const dateLocales: Record<Locale, DateFnsLocale> = { en: enUS, ka, ru };

export function ProductTour() {
  const { t } = useLanguage();
  const tour = t.landing.tour;
  const [active, setActive] = useState<TabId>("inventory");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs: { id: TabId; label: string; desc: string; icon: typeof Package }[] = [
    { id: "inventory", label: t.nav.inventory, desc: tour.inventoryDesc, icon: Package },
    { id: "calendar", label: t.bookings.calendar.calendar, desc: tour.calendarDesc, icon: CalendarDays },
    { id: "customers", label: t.nav.customers, desc: tour.customersDesc, icon: Users },
    { id: "invoices", label: t.nav.invoices, desc: tour.invoicesDesc, icon: FileText },
    { id: "dashboard", label: t.nav.dashboard, desc: tour.dashboardDesc, icon: LayoutDashboard },
  ];
  const current = tabs.find((x) => x.id === active)!;

  // Roving focus: arrow keys move between tabs, as in any tablist.
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    setActive(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <section id="features" aria-labelledby="tour-title" className="scroll-mt-20 border-t">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="q-reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 id="tour-title" className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
              {tour.title}
            </h2>
            <p className="mt-3 text-muted-foreground">{tour.subtitle}</p>
          </div>
          <p className="text-[0.8125rem] text-muted-foreground">{tour.sample}</p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
          {/* Tabs: a swipeable row on phones, a vertical list with descriptions on desktop */}
          <div
            role="tablist"
            aria-label={tour.label}
            aria-orientation="vertical"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
          >
            {tabs.map((tab, i) => {
              const on = tab.id === active;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tour-tab-${tab.id}`}
                  aria-selected={on}
                  aria-controls="tour-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(tab.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn(
                    "group relative flex flex-shrink-0 items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer lg:border-transparent lg:py-4",
                    on ? "border-foreground/15 bg-card lg:border-border" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  {/* Active marker: the same signal bar the app sidebar uses */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-y-3 left-0 hidden w-[3px] rounded-r-full bg-brand transition-opacity duration-200 lg:block",
                      on ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <Icon aria-hidden className={cn("mt-0.5 size-[18px] flex-shrink-0", on && "text-foreground")} />
                  <span className="min-w-0">
                    <span className={cn("block text-[0.9375rem] font-semibold tracking-[-0.01em] whitespace-nowrap", on && "text-foreground")}>
                      {tab.label}
                    </span>
                    <span className={cn("mt-1 hidden max-w-[38ch] text-sm leading-snug text-muted-foreground", on && "lg:block")}>
                      {tab.desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="min-w-0">
            {/* Phones have no room for descriptions in the tab row, so the active one sits above the screen */}
            <p className="mb-4 text-[0.9375rem] text-muted-foreground lg:hidden">{current.desc}</p>
            <div
              id="tour-panel"
              role="tabpanel"
              aria-labelledby={`tour-tab-${active}`}
              className="overflow-hidden rounded-xl border bg-card shadow-float"
            >
              <div key={active} className="q-page min-h-[430px]">
                {active === "inventory" && <InventoryScreen />}
                {active === "calendar" && <CalendarScreen />}
                {active === "customers" && <CustomersScreen />}
                {active === "invoices" && <InvoicesScreen />}
                {active === "dashboard" && <DashboardScreen />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function ScreenHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h3>
        {subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------- Inventory ------------------------------- */

const ASSETS: { name: string; category: string; serial: string; rate: number; deposit: number; status: AssetStatus }[] = [
  { name: "Sony FX6 kit", category: "Cinema cameras", serial: "5104382", rate: 180, deposit: 1500, status: "rented" },
  { name: "DJI Ronin 4D", category: "Stabilizers", serial: "4DX2210931", rate: 145, deposit: 1200, status: "available" },
  { name: "Aputure 600d pair", category: "Lighting", serial: "AP6D-77310", rate: 90, deposit: 400, status: "maintenance" },
  { name: "Canon CN-E lens set", category: "Lenses", serial: "CNE-30551", rate: 120, deposit: 900, status: "available" },
  { name: "Sennheiser MKH 416", category: "Audio", serial: "3051187", rate: 25, deposit: 150, status: "rented" },
  { name: "Manfrotto 504X tripod", category: "Support", serial: "MF504-2219", rate: 15, deposit: 80, status: "available" },
];

function InventoryScreen() {
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();
  const [filter, setFilter] = useState<"all" | AssetStatus>("all");
  const count = (s: AssetStatus) => ASSETS.filter((a) => a.status === s).length;
  const rows = filter === "all" ? ASSETS : ASSETS.filter((a) => a.status === filter);

  const subtitle = t.inventory.subtitle
    .replace("{total}", String(ASSETS.length))
    .replace("{available}", String(count("available")))
    .replace("{rented}", String(count("rented")))
    .replace("{maintenance}", String(count("maintenance")));

  return (
    <>
      <ScreenHeader title={t.inventory.title} subtitle={subtitle} />
      <div className="overflow-x-auto border-b px-4 py-3 [scrollbar-width:none] sm:px-5">
        <Segmented
          label={t.common.status}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t.inventory.allStatuses },
            { value: "available", label: t.status.asset.available },
            { value: "rented", label: t.status.asset.rented },
            { value: "maintenance", label: t.status.asset.maintenance },
          ]}
        />
      </div>
      <ul>
        {rows.map((a) => (
          <li key={a.serial} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{a.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {a.category} · {t.inventory.serialNo} <span className="font-mono">{a.serial}</span>
              </p>
            </div>
            <div className="hidden text-right text-xs tabular-nums sm:block">
              <p className="text-sm text-foreground">
                {formatCurrency(a.rate)} <span className="text-muted-foreground">/ {t.inventory.perDay}</span>
              </p>
              <p className="text-muted-foreground">
                {t.inventory.deposit} {formatCurrency(a.deposit)}
              </p>
            </div>
            <StatusPill tone={assetTone[a.status]}>{t.status.asset[a.status]}</StatusPill>
          </li>
        ))}
      </ul>
    </>
  );
}

/* -------------------------------- Calendar -------------------------------- */

// Day-of-month ranges, inclusive. Kept within 28 days so every month fits.
const MONTH_BOOKINGS: { asset: string; who: string; from: number; to: number; status: BookingStatus }[] = [
  { asset: "Sony FX6 kit", who: "Mariam Tsereteli", from: 2, to: 4, status: "returned" },
  { asset: "DJI Ronin 4D", who: "Giorgi Kapanadze", from: 3, to: 7, status: "returned" },
  { asset: "Aputure 600d pair", who: "Kino Kartuli", from: 9, to: 12, status: "active" },
  { asset: "Sony FX6 kit", who: "Studio Lomi", from: 11, to: 15, status: "active" },
  { asset: "Canon CN-E lens set", who: "Nino Beridze", from: 17, to: 21, status: "confirmed" },
  { asset: "DJI Ronin 4D", who: "Tamar Lomidze", from: 19, to: 20, status: "confirmed" },
  { asset: "Sennheiser MKH 416", who: "Ana Gelashvili", from: 24, to: 26, status: "draft" },
];
const TRY = { asset: "Sony FX6 kit", from: 12, to: 14 };

function CalendarScreen() {
  const { t, locale } = useLanguage();
  const c = t.bookings.calendar;
  const tour = t.landing.tour;
  const isClient = useIsClient();
  const [view, setView] = useState<"month" | "timeline">("month");
  const [trying, setTrying] = useState(false);

  // Month math runs on the client so "this month" and "today" match the visitor.
  const now = isClient ? new Date() : null;
  const monthStart = now ? startOfMonth(now) : null;
  const weeks: Date[][] = [];
  if (monthStart) {
    const gridEnd = endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 });
    let d = startOfWeek(monthStart, { weekStartsOn: 1 });
    while (d <= gridEnd) {
      weeks.push(Array.from({ length: 7 }, (_, i) => addDays(d, i)));
      d = addDays(d, 7);
    }
  }
  const weekdays = monthStart
    ? weeks[0].map((d) => format(d, "EEEEEE", { locale: dateLocales[locale] }))
    : Array.from({ length: 7 }, () => " ");

  const day = (n: number) => (monthStart ? new Date(monthStart.getFullYear(), monthStart.getMonth(), n) : null);
  const bookings = [
    ...MONTH_BOOKINGS.map((b) => ({ ...b, ghost: false })),
    ...(trying ? [{ ...TRY, who: "", status: "draft" as BookingStatus, ghost: true }] : []),
  ];

  return (
    <>
      <ScreenHeader
        title={t.bookings.title}
        subtitle={monthStart ? format(monthStart, "LLLL yyyy", { locale: dateLocales[locale] }) : " "}
      >
        <Segmented
          label={c.calendar}
          value={view}
          onChange={setView}
          options={[
            { value: "month", label: c.month, icon: CalendarDays },
            { value: "timeline", label: c.timeline, icon: Rows3 },
          ]}
        />
      </ScreenHeader>

      {view === "timeline" ? (
        <AvailabilityBoard className="rounded-none border-0" />
      ) : (
      <>
      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-7 border-b bg-muted/40">
            {weekdays.map((w, i) => (
              <div key={i} className="px-2 py-1.5 text-[0.6875rem] font-medium text-muted-foreground first-letter:uppercase">
                {w}
              </div>
            ))}
          </div>

          {weeks.map((week, wi) => {
            // Each booking becomes one bar per week it touches, stacked into lanes.
            const segs = bookings
              .map((b) => {
                const from = day(b.from)!;
                const to = day(b.to)!;
                const s = week.findIndex((d) => d >= from && d <= to);
                if (s < 0) return null;
                let e = s;
                while (e + 1 < 7 && week[e + 1] <= to) e++;
                return { b, s, e };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null);
            const laneEnds: number[] = [];
            const placed = segs.map((seg) => {
              let lane = laneEnds.findIndex((end) => end < seg.s);
              if (lane < 0) lane = laneEnds.length;
              laneEnds[lane] = seg.e;
              return { ...seg, lane };
            });

            return (
              <div
                key={wi}
                className="grid min-h-[72px] grid-cols-7 border-b last:border-b-0"
                // Fixed first row: the day cells span every row, so an auto row would collapse under the bars.
                style={{ gridTemplateRows: `30px repeat(${Math.max(1, laneEnds.length)}, 24px)` }}
              >
                {week.map((d, di) => (
                  <div
                    key={di}
                    className={cn("border-r px-2 pt-1.5 text-xs tabular-nums last:border-r-0", !isSameMonth(d, monthStart!) && "text-muted-foreground/50")}
                    style={{ gridColumn: di + 1, gridRow: `1 / span ${Math.max(2, laneEnds.length + 1)}` }}
                  >
                    <span className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1", isToday(d) && "bg-brand font-medium text-brand-foreground")}>
                      {d.getDate()}
                    </span>
                  </div>
                ))}
                {placed.map(({ b, s, e, lane }, i) => (
                  <div
                    key={i}
                    className={cn(
                      "z-10 mx-0.5 mb-1 flex items-center truncate rounded-[4px] border-l-[3px] px-1.5 text-[0.6875rem] leading-none font-medium",
                      b.ghost ? "border border-dashed border-destructive bg-destructive/10 text-destructive" : barTone[b.status]
                    )}
                    style={{ gridColumn: `${s + 1} / ${e + 2}`, gridRow: lane + 2 }}
                    title={b.ghost ? b.asset : `${b.asset} · ${b.who}`}
                  >
                    <span className="truncate">{b.ghost ? b.asset : `${b.asset} · ${b.who}`}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Conflict check: the same rule the booking form applies before saving */}
      <div className="flex flex-col gap-3 border-t px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        {trying ? (
          <div role="alert" className="flex flex-1 gap-2.5 rounded-md bg-destructive/8 p-3 text-destructive">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 flex-shrink-0" />
            <div>
              <p className="text-[0.8125rem] font-medium">{t.landing.features.conflictSampleTitle}</p>
              <p className="mt-0.5 text-xs text-destructive/85">{t.landing.features.conflictSampleBody}</p>
            </div>
          </div>
        ) : (
          <p className="flex-1 text-[0.8125rem] text-muted-foreground">{tour.conflictHint}</p>
        )}
        <button
          type="button"
          onClick={() => setTrying((v) => !v)}
          className="inline-flex h-9 flex-shrink-0 items-center justify-center rounded-lg border bg-background px-3 text-[0.8125rem] font-medium transition-colors duration-150 hover:bg-accent outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px cursor-pointer"
        >
          {trying ? tour.clear : tour.tryConflict}
        </button>
      </div>
      </>
      )}
    </>
  );
}

/* -------------------------------- Customers -------------------------------- */

const CUSTOMERS: Pick<Customer, "name" | "phone" | "idType" | "totalBookings" | "totalSpent">[] = [
  { name: "Studio Lomi", phone: "+995 555 10 22 31", idType: "national_id", totalBookings: 14, totalSpent: 6820 },
  { name: "Kino Kartuli", phone: "+995 555 73 90 64", idType: "national_id", totalBookings: 9, totalSpent: 4315 },
  { name: "Nino Beridze", phone: "+995 555 48 17 02", idType: "national_id", totalBookings: 7, totalSpent: 2140 },
  { name: "Mariam Tsereteli", phone: "+995 555 91 04 37", idType: "passport", totalBookings: 5, totalSpent: 1560 },
  { name: "Giorgi Kapanadze", phone: "+995 555 26 58 11", idType: "drivers_license", totalBookings: 3, totalSpent: 870 },
];

function CustomersScreen() {
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();
  const [q, setQ] = useState("");
  const idLabel: Record<Customer["idType"], string> = {
    national_id: t.customers.nationalId,
    passport: t.customers.passport,
    drivers_license: t.customers.driversLicense,
  };
  const needle = q.trim().toLowerCase().replace(/\s+/g, "");
  const rows = CUSTOMERS.filter(
    (c) => !needle || c.name.toLowerCase().replace(/\s+/g, "").includes(needle) || c.phone.replace(/\s+/g, "").includes(needle)
  );

  return (
    <>
      <ScreenHeader title={t.customers.title} subtitle={t.customers.subtitle.replace("{total}", String(CUSTOMERS.length))} />
      <div className="border-b px-4 py-3 sm:px-5">
        <label className="relative block">
          <span className="sr-only">{t.common.search}</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="tour-customer-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.customers.searchPlaceholder}
            className="h-9 w-full rounded-lg border bg-background pr-3 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-xs sm:text-sm"
          />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-muted-foreground">{t.customers.noCustomers}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="px-4 py-2 font-medium sm:px-5">{t.table.customer}</th>
              <th className="hidden px-2 py-2 font-medium md:table-cell">{t.customers.idType}</th>
              <th className="px-2 py-2 text-right font-medium">{t.table.bookings}</th>
              <th className="px-4 py-2 text-right font-medium sm:px-5">{t.table.totalSpent}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.name} className="border-b last:border-b-0">
                <td className="px-4 py-2.5 sm:px-5">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">{c.phone}</p>
                </td>
                <td className="hidden px-2 py-2.5 text-muted-foreground md:table-cell">{idLabel[c.idType]}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{c.totalBookings}</td>
                <td className="px-4 py-2.5 text-right font-medium tabular-nums sm:px-5">{formatCurrency(c.totalSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

/* -------------------------------- Invoices -------------------------------- */

const INVOICES: {
  no: string;
  customer: string;
  status: InvoiceStatus;
  paid: number;
  discount: number;
  items: { d: string; qty: number; unit: number }[];
}[] = [
  { no: "INV-0042", customer: "Studio Lomi", status: "partial", paid: 400, discount: 0, items: [{ d: "Sony FX6 kit", qty: 3, unit: 180 }, { d: "Aputure 600d pair", qty: 3, unit: 90 }] },
  { no: "INV-0041", customer: "Nino Beridze", status: "paid", paid: 340, discount: 20, items: [{ d: "Canon CN-E lens set", qty: 3, unit: 120 }] },
  { no: "INV-0040", customer: "Kino Kartuli", status: "overdue", paid: 0, discount: 0, items: [{ d: "Aputure 600d pair", qty: 2, unit: 90 }, { d: "Sennheiser MKH 416", qty: 2, unit: 25 }] },
  { no: "INV-0039", customer: "Mariam Tsereteli", status: "unpaid", paid: 0, discount: 0, items: [{ d: "DJI Ronin 4D", qty: 3, unit: 145 }] },
];
const invTotal = (inv: (typeof INVOICES)[number]) => inv.items.reduce((s, i) => s + i.qty * i.unit, 0) - inv.discount;

function InvoicesScreen() {
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();
  const [sel, setSel] = useState(INVOICES[0].no);
  const inv = INVOICES.find((i) => i.no === sel)!;
  const subtotal = inv.items.reduce((s, i) => s + i.qty * i.unit, 0);
  const total = invTotal(inv);

  const sum = INVOICES.reduce((s, i) => s + invTotal(i), 0);
  const paid = INVOICES.filter((i) => i.status === "paid").reduce((s, i) => s + invTotal(i), 0);
  const outstanding = INVOICES.filter((i) => i.status !== "paid").reduce((s, i) => s + invTotal(i) - i.paid, 0);

  return (
    <>
      <ScreenHeader
        title={t.invoices.title}
        subtitle={t.invoices.subtitle
          .replace("{total}", formatCurrency(sum))
          .replace("{paid}", formatCurrency(paid))
          .replace("{outstanding}", formatCurrency(outstanding))}
      />
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ul className="border-b md:border-r md:border-b-0">
          {INVOICES.map((i) => {
            const on = i.no === sel;
            return (
              <li key={i.no} className="border-b last:border-b-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSel(i.no)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:bg-accent sm:px-5 cursor-pointer",
                    on ? "bg-muted/70" : "hover:bg-accent/50"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[0.8125rem]">{i.no}</p>
                    <p className="truncate text-xs text-muted-foreground">{i.customer}</p>
                  </div>
                  <span className="text-sm tabular-nums">{formatCurrency(invTotal(i))}</span>
                  <StatusPill tone={invoiceTone[i.status]}>{t.status.invoice[i.status]}</StatusPill>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Invoice detail, laid out like the app's invoice dialog */}
        <div className="p-4 text-[0.8125rem] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-medium">{inv.no}</p>
              <p className="text-xs text-muted-foreground">{inv.customer}</p>
            </div>
            <StatusPill tone={invoiceTone[inv.status]}>{t.status.invoice[inv.status]}</StatusPill>
          </div>
          <table className="mt-4 w-full">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="pb-1.5 font-medium">{t.table.description}</th>
                <th className="pb-1.5 text-right font-medium">{t.table.qty}</th>
                <th className="pb-1.5 text-right font-medium">{t.table.total}</th>
              </tr>
            </thead>
            <tbody>
              {inv.items.map((it) => (
                <tr key={it.d} className="border-b">
                  <td className="py-2">{it.d}</td>
                  <td className="py-2 text-right tabular-nums text-muted-foreground">
                    {it.qty} × {formatCurrency(it.unit)}
                  </td>
                  <td className="py-2 text-right tabular-nums">{formatCurrency(it.qty * it.unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="mt-3 space-y-1.5 tabular-nums">
            <div className="flex justify-between text-muted-foreground"><dt>{t.invoices.subtotal}</dt><dd>{formatCurrency(subtotal)}</dd></div>
            {inv.discount > 0 && (
              <div className="flex justify-between text-muted-foreground"><dt>{t.invoices.discount}</dt><dd>−{formatCurrency(inv.discount)}</dd></div>
            )}
            <div className="flex justify-between border-t pt-2 font-medium"><dt>{t.invoices.total}</dt><dd>{formatCurrency(total)}</dd></div>
            <div className="flex justify-between text-success"><dt>{t.invoices.paidAmount}</dt><dd>{formatCurrency(inv.paid)}</dd></div>
            <div className={cn("flex justify-between font-medium", total - inv.paid > 0 ? "text-destructive" : "text-success")}>
              <dt>{t.invoices.balanceDue}</dt>
              <dd>{formatCurrency(total - inv.paid)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </>
  );
}

/* -------------------------------- Dashboard -------------------------------- */

const REVENUE = [5210, 6045, 5480, 7120, 7710, 8640];
const CATEGORIES = [
  { name: "Lenses", count: 14 },
  { name: "Lighting", count: 11 },
  { name: "Cinema cameras", count: 9 },
  { name: "Audio", count: 8 },
  { name: "Support", count: 6 },
];

function DashboardScreen() {
  const { t, locale } = useLanguage();
  const { formatCurrency } = useCurrency();
  const isClient = useIsClient();
  const d = t.dashboard;
  const max = Math.max(...REVENUE);
  const catMax = Math.max(...CATEGORIES.map((c) => c.count));
  const months = REVENUE.map((_, i) =>
    isClient ? format(subMonths(new Date(), REVENUE.length - 1 - i), "LLL", { locale: dateLocales[locale] }) : " "
  );

  const kpis = [
    { label: d.totalAssets, value: "48", note: d.assetsAddedThisMonth.replace("{n}", "3") },
    { label: d.activeBookings, value: "12", note: d.bookingsEndingThisWeek.replace("{n}", "4") },
    { label: d.monthlyRevenue, value: formatCurrency(REVENUE[REVENUE.length - 1]), note: d.revenueVsLastMonth.replace("{n}", "12") },
    { label: d.overdueInvoices, value: "1", note: d.requiresAction.replace("{n}", "1"), warn: true },
  ];

  return (
    <>
      <ScreenHeader title={d.title} subtitle={d.welcomeBack.replace("{name}", "Nino")} />
      {/* KPI strip: one bordered row split by hairlines, as in the app */}
      <div className="grid grid-cols-2 border-b md:grid-cols-4">
        {kpis.map((k, i) => (
          <div key={k.label} className={cn("px-4 py-3.5 sm:px-5", i % 2 === 1 && "border-l", i >= 2 && "border-t md:border-t-0", i === 2 && "md:border-l")}>
            <p className="truncate text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-xl font-semibold tracking-[-0.02em] tabular-nums">{k.value}</p>
            <p className={cn("mt-0.5 truncate text-[0.6875rem]", k.warn ? "text-destructive" : "text-muted-foreground")}>{k.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 p-4 sm:p-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <figure>
          <figcaption className="text-xs font-medium">{d.revenueChart}</figcaption>
          <div className="mt-3 flex h-36 items-end gap-2" role="img" aria-label={d.revenueChart}>
            {REVENUE.map((v, i) => (
              <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1.5">
                <div
                  className={cn("rounded-t-[4px]", i === REVENUE.length - 1 ? "bg-brand" : "bg-foreground/15")}
                  style={{ height: `${(v / max) * 100}%` }}
                  title={formatCurrency(v)}
                />
                <span className="truncate text-center text-[0.6875rem] text-muted-foreground first-letter:uppercase">{months[i]}</span>
              </div>
            ))}
          </div>
        </figure>
        <figure>
          <figcaption className="text-xs font-medium">{d.categoryChart}</figcaption>
          <ul className="mt-3 space-y-2.5">
            {CATEGORIES.map((c) => (
              <li key={c.name} className="text-xs">
                <div className="flex justify-between gap-2">
                  <span className="truncate">{c.name}</span>
                  <span className="tabular-nums text-muted-foreground">{c.count}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-foreground/70" style={{ width: `${(c.count / catMax) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </>
  );
}
