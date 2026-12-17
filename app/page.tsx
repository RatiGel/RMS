"use client";

import Link from "next/link";
import Image, { type StaticImageData } from "next/image";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Check,
  Minus,
  Sun,
  Moon,
  Globe,
  AlertTriangle,
  Package,
  CalendarCheck,
  ReceiptText,
} from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { formatDayMonth } from "@/lib/i18n/dates";
import { useCurrency, Currency } from "@/contexts/currency-context";
import { Locale } from "@/lib/i18n/translations";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusPill, assetTone } from "@/components/shared/status-badge";
import { Segmented } from "@/components/shared/segmented";
import { AvailabilityBoard } from "@/components/landing/availability-board";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-client-state";
import type { AssetStatus } from "@/types";

// Photography: Pexels License (free for commercial use). Product shots: the real dashboard, sample data.
import heroLenses from "@/assets/landing/hero-lenses.jpg";
import tbilisiPhoto from "@/assets/landing/tbilisi.jpg";
import verticalCamera from "@/assets/landing/vertical-camera.jpg";
import verticalAv from "@/assets/landing/vertical-av.jpg";
import verticalTools from "@/assets/landing/vertical-tools.jpg";
import verticalParty from "@/assets/landing/vertical-party.jpg";
import verticalOutdoor from "@/assets/landing/vertical-outdoor.jpg";
import productKaLight from "@/assets/landing/product-ka-light.webp";
import productKaDark from "@/assets/landing/product-ka-dark.webp";
import productEnLight from "@/assets/landing/product-en-light.webp";
import productEnDark from "@/assets/landing/product-en-dark.webp";
import productRuLight from "@/assets/landing/product-ru-light.webp";
import productRuDark from "@/assets/landing/product-ru-dark.webp";

const productShots: Record<Locale, { light: StaticImageData; dark: StaticImageData }> = {
  ka: { light: productKaLight, dark: productKaDark },
  en: { light: productEnLight, dark: productEnDark },
  ru: { light: productRuLight, dark: productRuDark },
};

const localeNames: Record<Locale, string> = { en: "English", ka: "ქართული", ru: "Русский" };
const localeShort: Record<Locale, string> = { en: "EN", ka: "KA", ru: "RU" };

/** Money in the visitor's chosen currency, same formatter as the app. */
function useMoney() {
  return useCurrency().formatCurrency;
}

export default function LandingPage() {
  const { t, locale } = useLanguage();
  const l = t.landing;

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
      <SiteNav />

      <main className="flex-1">
        {/* Hero: asymmetric split, product board on the right */}
        <section className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pt-14 pb-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pt-20 lg:pb-24">
          <div>
            <h1
              className={cn(
                "q-rise leading-[1.08] font-semibold tracking-[-0.04em] text-balance",
                // Georgian and Cyrillic set wider than Latin: step the scale down so the headline stays at 3 lines
                locale === "en" ? "text-[2.5rem] sm:text-5xl lg:text-[3.25rem]" : "text-[2rem] sm:text-[2.5rem] lg:text-[2.625rem] tracking-[-0.03em]"
              )}
              style={{ "--d": "0ms" } as React.CSSProperties}
            >
              {l.hero.title}
            </h1>
            <p
              className="q-rise mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground"
              style={{ "--d": "80ms" } as React.CSSProperties}
            >
              {l.hero.subtitle}
            </p>
            <div className="q-rise mt-8 flex flex-wrap gap-3" style={{ "--d": "160ms" } as React.CSSProperties}>
              <Link href="/register" className={buttonVariants({ size: "lg", className: "group" })}>
                {l.nav.startFree}
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/join" className={buttonVariants({ size: "lg", variant: "outline" })}>
                {l.hero.secondary}
              </Link>
            </div>
          </div>

          {/* The shelf and the schedule: real gear photo, live board overlapping its lower edge */}
          <div className="q-rise relative min-w-0" style={{ "--d": "200ms" } as React.CSSProperties}>
            <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-muted lg:ml-16 lg:aspect-[5/4]">
              <Image
                src={heroLenses}
                alt={l.hero.photoAlt}
                fill
                sizes="(min-width: 1280px) 660px, (min-width: 1024px) 52vw, 100vw"
                placeholder="blur"
                loading="eager"
                fetchPriority="high"
                className="object-cover object-[28%_50%]"
              />
            </div>
            <AvailabilityBoard className="relative mx-3 -mt-14 shadow-float sm:mx-8 sm:-mt-24 lg:mx-0 lg:-mt-36 lg:mr-4" />
          </div>
        </section>

        <Verticals />

        <FeatureBento />
        <HowItWorks />
        <LocalSection />
        <Pricing />

        {/* Closing call to action */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
          <div className="q-reveal flex flex-col gap-8 rounded-xl border bg-card p-8 sm:p-12 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{l.cta.title}</h2>
              <p className="mt-3 text-muted-foreground">{l.cta.body}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                {l.nav.startFree}
              </Link>
              <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
                {l.nav.signIn}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SiteNav() {
  const { t, locale, setLocale } = useLanguage();
  const { setTheme, resolvedTheme } = useTheme();
  const l = t.landing;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span aria-hidden className="q-mark" />
          <span className="text-base font-semibold tracking-[-0.02em]">Qiravo</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">{l.nav.features}</a>
          <a href="#pricing" className="transition-colors hover:text-foreground">{l.nav.pricing}</a>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={localeNames[locale]}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
            >
              <Globe className="size-4" />
              <span className="font-mono text-xs">{localeShort[locale]}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
                {(Object.keys(localeNames) as Locale[]).map((loc) => (
                  <DropdownMenuRadioItem key={loc} value={loc}>{localeNames[loc]}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label={l.nav.toggleTheme}
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
          >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </button>

          <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>
            {l.nav.signIn}
          </Link>
          <Link href="/register" className={cn(buttonVariants(), "ml-1 h-8 px-3 sm:h-9 sm:px-4")}>
            {l.nav.startFree}
          </Link>
        </div>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------------ */

function Verticals() {
  const { t } = useLanguage();
  const v = t.landing.verticals;
  const items = [
    { label: v.v1, img: verticalCamera },
    { label: v.v2, img: verticalAv },
    { label: v.v3, img: verticalTools },
    { label: v.v4, img: verticalParty },
    { label: v.v5, img: verticalOutdoor },
  ];

  return (
    <section aria-labelledby="verticals-title" className="border-t">
      <div className="mx-auto max-w-7xl px-5 pt-12 pb-4 sm:px-8 lg:pt-14 lg:pb-6">
        <h2 id="verticals-title" className="text-sm text-muted-foreground">
          {v.title}
        </h2>
        {/* Mobile: swipeable row. Desktop: five columns, even ones dropped for rhythm. */}
        <ul className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:scroll-px-8 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {items.map((it) => (
            <li key={it.label} className="q-reveal w-[64%] flex-shrink-0 snap-start sm:w-[38%] lg:w-auto lg:even:mt-10">
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                  <Image
                    src={it.img}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 240px, (min-width: 1024px) 19vw, (min-width: 640px) 38vw, 64vw"
                    placeholder="blur"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-[0.9375rem] font-medium tracking-[-0.01em]">{it.label}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const sampleAssets: { name: string; category: string; status: AssetStatus; rate: number }[] = [
  { name: "Sony FX6 kit", category: "Cinema cameras", status: "rented", rate: 180 },
  { name: "DJI Ronin 4D", category: "Stabilizers", status: "available", rate: 145 },
  { name: "Aputure 600d pair", category: "Lighting", status: "maintenance", rate: 90 },
  { name: "Canon CN-E lens set", category: "Lenses", status: "available", rate: 120 },
];

function FeatureBento() {
  const { t } = useLanguage();
  const formatCurrency = useMoney();
  const f = t.landing.features;

  const roles = [
    { name: f.owner, desc: f.ownerDesc, initials: "NB" },
    { name: f.admin, desc: f.adminDesc, initials: "GK" },
    { name: f.staff, desc: f.staffDesc, initials: "LJ" },
  ];

  return (
    <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
      <h2 className="q-reveal max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{f.title}</h2>

      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
        {/* Inventory: wide, card surface, real status pills */}
        <article className="q-reveal flex flex-col rounded-xl border bg-card p-6 sm:p-8 lg:col-span-2">
          <h3 className="text-lg font-semibold tracking-[-0.015em]">{f.inventoryTitle}</h3>
          <p className="mt-2 max-w-[52ch] text-[0.9375rem] text-muted-foreground">{f.inventoryBody}</p>
          <ul className="mt-6 overflow-hidden rounded-lg border">
            {sampleAssets.map((a) => (
              <li key={a.name} className="flex items-center gap-4 border-b bg-background/60 px-4 py-3 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.category}</p>
                </div>
                <span className="hidden text-sm tabular-nums text-muted-foreground sm:block">
                  {formatCurrency(a.rate)} / {t.inventory.perDay}
                </span>
                <StatusPill tone={assetTone[a.status]}>{t.status.asset[a.status]}</StatusPill>
              </li>
            ))}
          </ul>
        </article>

        {/* Conflicts: narrow, muted surface, inline error state */}
        <article className="q-reveal flex flex-col rounded-xl border bg-muted/60 p-6 sm:p-8">
          <h3 className="text-lg font-semibold tracking-[-0.015em]">{f.conflictsTitle}</h3>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">{f.conflictsBody}</p>
          <div className="mt-auto pt-6">
            <div className="rounded-lg border bg-card p-4">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border border-destructive/50 px-3 py-2 font-mono text-[0.8125rem]">12.05</div>
                <div className="rounded-md border border-destructive/50 px-3 py-2 font-mono text-[0.8125rem]">14.05</div>
              </div>
              <div className="mt-3 flex gap-2.5 rounded-md bg-destructive/8 p-3 text-destructive">
                <AlertTriangle aria-hidden className="mt-0.5 size-4 flex-shrink-0" />
                <div>
                  <p className="text-[0.8125rem] font-medium">{f.conflictSampleTitle}</p>
                  <p className="mt-0.5 text-xs text-destructive/85">{f.conflictSampleBody}</p>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Invoicing: narrow, ink surface */}
        <article className="q-reveal flex flex-col rounded-xl bg-[oklch(0.2_0.012_262)] p-6 text-[oklch(0.93_0.004_260)] sm:p-8 dark:bg-[oklch(0.135_0.006_262)] dark:ring-1 dark:ring-white/8">
          <h3 className="text-lg font-semibold tracking-[-0.015em] text-white">{f.invoicingTitle}</h3>
          <p className="mt-2 text-[0.9375rem] text-white/60">{f.invoicingBody}</p>
          <div className="mt-auto pt-6">
            <div className="rounded-lg border border-white/12 p-4 text-[0.8125rem]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-white">INV-0042</span>
                <StatusPill tone="info" className="bg-white/10 text-white">{t.status.invoice.partial}</StatusPill>
              </div>
              <dl className="mt-4 space-y-1.5 tabular-nums">
                <div className="flex justify-between text-white/60"><dt>Sony FX6 kit, 3 d</dt><dd>{formatCurrency(540)}</dd></div>
                <div className="flex justify-between text-white/60"><dt>Lighting, 3 d</dt><dd>{formatCurrency(270)}</dd></div>
                <div className="flex justify-between border-t border-white/12 pt-2 font-medium text-white"><dt>{f.total}</dt><dd>{formatCurrency(810)}</dd></div>
                <div className="flex justify-between text-white/60"><dt>{f.paid}</dt><dd>{formatCurrency(400)}</dd></div>
                <div className="flex justify-between font-medium text-brand"><dt>{f.balance}</dt><dd>{formatCurrency(410)}</dd></div>
              </dl>
            </div>
          </div>
        </article>

        {/* Team: wide, brand-tinted surface */}
        <article className="q-reveal flex flex-col gap-6 rounded-xl border border-brand/25 bg-brand/8 p-6 sm:p-8 lg:col-span-2">
          <div className="max-w-[52ch]">
            <h3 className="text-lg font-semibold tracking-[-0.015em]">{f.teamTitle}</h3>
            <p className="mt-2 text-[0.9375rem] text-muted-foreground">{f.teamBody}</p>
          </div>
          <ul className="mt-auto grid gap-2 sm:grid-cols-3">
            {roles.map((r) => (
              <li key={r.name} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-[0.625rem] font-semibold text-background">
                    {r.initials}
                  </span>
                  <span className="text-sm font-medium">{r.name}</span>
                </div>
                <p className="mt-2.5 text-[0.8125rem] leading-snug text-muted-foreground">{r.desc}</p>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function HowItWorks() {
  const { t, locale } = useLanguage();
  const h = t.landing.how;
  const shot = productShots[locale];
  const steps = [
    { icon: Package, title: h.s1t, body: h.s1b },
    { icon: CalendarCheck, title: h.s2t, body: h.s2b },
    { icon: ReceiptText, title: h.s3t, body: h.s3b },
  ];
  const shotSizes = "(min-width: 1024px) 860px, 100vw";

  return (
    <section className="overflow-hidden border-t">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="q-reveal text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{h.title}</h2>
          <ol className="mt-10">
            {steps.map(({ icon: Icon, title, body }) => (
              <li key={title} className="q-reveal flex gap-5 border-t py-6 first:border-t-0 first:pt-0">
                <span className="flex size-10 flex-shrink-0 items-center justify-center rounded-lg border bg-card">
                  <Icon aria-hidden className="size-[18px]" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.015em]">{title}</h3>
                  <p className="mt-1.5 max-w-[44ch] text-[0.9375rem] text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* The real dashboard (sample data), pushed past the right edge of the grid */}
        <div className="q-reveal -mr-16 sm:-mr-24 lg:-mr-40 xl:-mr-56">
          <div className="rounded-xl border bg-muted/60 p-1.5 shadow-float sm:p-2">
            <Image
              src={shot.light}
              alt={h.shotAlt}
              sizes={shotSizes}
              placeholder="blur"
              className="block h-auto w-full rounded-lg border dark:hidden"
            />
            <Image
              src={shot.dark}
              alt={h.shotAlt}
              sizes={shotSizes}
              placeholder="blur"
              className="hidden h-auto w-full rounded-lg border dark:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function LocalSection() {
  const { t, locale, setLocale } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const formatCurrency = useMoney();
  const isClient = useIsClient();
  const lc = t.landing.local;
  // ICU month names can differ between server and browser, so format on the client.
  const sampleDate = isClient
    ? formatDayMonth(new Date(2026, 4, 12), locale)
    : "";

  return (
    <section className="mx-auto max-w-7xl px-5 sm:px-8">
      {/* Photo band: Narikala stays visible on the left, copy and the live switcher sit on the scrim to the right */}
      <div className="q-reveal relative isolate overflow-hidden rounded-xl bg-[oklch(0.2_0.012_262)]">
        <Image
          src={tbilisiPhoto}
          alt={lc.photoAlt}
          fill
          sizes="(min-width: 1280px) 1216px, 100vw"
          placeholder="blur"
          className="-z-10 object-cover object-[30%_40%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[oklch(0.16_0.01_262/0.72)] md:bg-transparent md:bg-linear-to-l md:from-[oklch(0.16_0.01_262/0.92)] md:from-35% md:via-[oklch(0.16_0.01_262/0.55)] md:via-60% md:to-[oklch(0.16_0.01_262/0)]"
        />
        <div className="max-w-2xl px-6 py-14 sm:px-12 sm:py-16 md:ml-auto lg:py-24">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance text-white sm:text-4xl">{lc.title}</h2>
          <p className="mt-4 max-w-[46ch] text-white/75">{lc.body}</p>

          <div className="mt-10 inline-flex flex-wrap items-center gap-x-5 gap-y-4 rounded-xl border bg-background p-4 text-foreground">
            <span className="text-[0.8125rem] text-muted-foreground">{lc.try}</span>
            <Segmented
              label={t.settings.language}
              value={locale}
              onChange={(v) => setLocale(v)}
              options={(["ka", "en", "ru"] as Locale[]).map((v) => ({ value: v, label: localeShort[v] }))}
            />
            <Segmented
              label={t.settings.currency}
              value={currency}
              onChange={(v) => setCurrency(v)}
              options={(["GEL", "USD"] as Currency[]).map((v) => ({ value: v, label: v === "GEL" ? "₾ GEL" : "$ USD" }))}
            />
            <span className="font-mono text-sm tabular-nums" aria-live="polite">
              {formatCurrency(1240)}{sampleDate && `, ${sampleDate}`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Pricing() {
  const { t } = useLanguage();
  const p = t.landing.pricing;

  const plans = [
    {
      name: p.trial,
      price: p.free,
      per: "",
      desc: p.trialDesc,
      feats: [
        { label: p.unlimitedAssets, ok: true },
        { label: p.teamAccess, ok: false },
        { label: p.invoicing, ok: false },
      ],
      featured: false,
    },
    {
      name: p.starter,
      price: "10 ₾",
      per: p.perMonth,
      desc: p.starterDesc,
      feats: [
        { label: p.assetLimit.replace("{n}", "20"), ok: true },
        { label: p.teamAccess, ok: false },
        { label: p.invoicing, ok: false },
      ],
      featured: false,
    },
    {
      name: p.pro,
      price: "30 ₾",
      per: p.perMonth,
      desc: p.proDesc,
      feats: [
        { label: p.unlimitedAssets, ok: true },
        { label: p.teamAccess, ok: true },
        { label: p.invoicing, ok: true },
        { label: p.allFeatures, ok: true },
      ],
      featured: true,
    },
  ];

  return (
    <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
      <div className="q-reveal max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{p.title}</h2>
        <p className="mt-3 text-muted-foreground">{p.subtitle}</p>
      </div>

      <div className="q-reveal mt-12 grid gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "flex flex-col p-7 sm:p-8",
              plan.featured
                ? "bg-[oklch(0.2_0.012_262)] text-[oklch(0.93_0.004_260)] dark:bg-[oklch(0.135_0.006_262)]"
                : "bg-card"
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className={cn("text-base font-semibold", plan.featured && "text-white")}>{plan.name}</h3>
              {plan.featured && (
                <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-medium text-brand-foreground">{p.mostPopular}</span>
              )}
            </div>
            <p className={cn("mt-1 text-sm", plan.featured ? "text-white/60" : "text-muted-foreground")}>{plan.desc}</p>
            <p className="mt-6 flex items-baseline gap-1">
              <span className={cn("text-4xl font-semibold tracking-[-0.03em] tabular-nums", plan.featured && "text-white")}>{plan.price}</span>
              {plan.per && <span className={cn("text-sm", plan.featured ? "text-white/60" : "text-muted-foreground")}>{plan.per}</span>}
            </p>
            <ul className="mt-6 space-y-2.5 border-t pt-6 text-sm" style={plan.featured ? { borderColor: "oklch(1 0 0 / 0.12)" } : undefined}>
              {plan.feats.map((f) => (
                <li
                  key={f.label}
                  className={cn(
                    "flex items-start gap-2.5",
                    !f.ok && (plan.featured ? "text-white/40" : "text-muted-foreground")
                  )}
                >
                  {f.ok ? (
                    <Check aria-label={p.included} className={cn("mt-0.5 size-4 flex-shrink-0", plan.featured ? "text-brand" : "text-foreground")} />
                  ) : (
                    <Minus aria-label={p.notIncluded} className="mt-0.5 size-4 flex-shrink-0" />
                  )}
                  {f.label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="q-reveal mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{p.note}</p>
        <Link href="/register" className={buttonVariants({ className: "w-fit" })}>
          {t.landing.nav.startFree}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function SiteFooter() {
  const { t } = useLanguage();
  const f = t.landing.footer;
  const n = t.landing.nav;

  const cols = [
    {
      title: f.product,
      links: [
        { label: n.features, href: "#features" },
        { label: n.pricing, href: "#pricing" },
      ],
    },
    {
      title: f.account,
      links: [
        { label: n.signIn, href: "/login" },
        { label: n.startFree, href: "/register" },
        { label: t.landing.hero.secondary, href: "/join" },
      ],
    },
    {
      title: f.contact,
      links: [
        { label: "hello@rms.app", href: "mailto:hello@rms.app" },
        { label: "+995 32 200 00 00", href: "tel:+995322000000" },
      ],
    },
  ];

  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span aria-hidden className="q-mark" />
            <span className="text-base font-semibold tracking-[-0.02em]">Qiravo</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{f.tagline}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-medium">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {c.links.map((lnk) => (
                <li key={lnk.label}>
                  <Link href={lnk.href} className="transition-colors hover:text-foreground">
                    {lnk.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>&copy; {new Date().getFullYear()} Qiravo. {f.rights}</p>
        <div className="flex gap-5">
          <Link href="#" className="hover:text-foreground">{f.privacy}</Link>
          <Link href="#" className="hover:text-foreground">{f.terms}</Link>
        </div>
      </div>
    </footer>
  );
}
