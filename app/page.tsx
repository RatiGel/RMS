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
  CalendarCheck2,
  Hash,
  UsersRound,
  Camera,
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
import { Segmented } from "@/components/shared/segmented";
import { AvailabilityBoard } from "@/components/landing/availability-board";
import { ProductTour } from "@/components/landing/product-tour";
import { TeamSection } from "@/components/landing/team-section";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-client-state";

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

      <main id="main" className="flex-1">
        {/* Hero: asymmetric split, product board on the right */}
        <section className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)] lg:gap-12 lg:pt-16 lg:pb-20">
          <div>
            {/* What shipped last: a real feature, links down to the tour */}
            <a
              href="#features"
              className="q-rise group mb-7 inline-flex items-center gap-2 rounded-md border bg-card py-1 pr-2 pl-2.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              <span aria-hidden className="size-1.5 rounded-full bg-brand" />
              {l.hero.badge}
              <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </a>
            <h1
              className={cn(
                "q-rise font-semibold text-balance",
                // Georgian and Cyrillic set wider than Latin: step the scale down so the headline keeps its shape.
                // Leading goes after the size: tailwind-merge drops a leading-* that precedes a text-* size.
                locale === "en"
                  ? "text-[2.75rem] sm:text-[3.5rem] lg:text-[3.75rem] leading-[1.03] tracking-[-0.045em]"
                  : "text-[2.125rem] sm:text-[2.75rem] lg:text-[2.875rem] leading-[1.12] tracking-[-0.03em]"
              )}
              style={{ "--d": "40ms" } as React.CSSProperties}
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
              <Link href="/join" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-foreground/15 hover:border-foreground/30")}>
                {l.hero.secondary}
              </Link>
            </div>
            <p className="q-rise mt-5 flex items-center gap-2 text-sm text-muted-foreground" style={{ "--d": "200ms" } as React.CSSProperties}>
              <Check aria-hidden className="size-4 text-success" />
              {l.cta.body}
            </p>
          </div>

          {/* The shelf and the schedule: real gear photo, live board overlapping its lower edge */}
          <div className="q-rise relative min-w-0" style={{ "--d": "200ms" } as React.CSSProperties}>
            <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-muted lg:ml-12 lg:aspect-[6/5]">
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

        <Facts />
        <Verticals />

        <ProductTour />
        <HowItWorks />
        <TeamSection />
        <LocalSection />
        <Pricing />

        {/* Closing call to action: ink band, same family as the photo band and the Pro plan */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
          <div className="q-reveal relative isolate overflow-hidden rounded-xl bg-[oklch(0.2_0.012_262)] px-6 py-14 text-white sm:px-12 sm:py-16 lg:px-16 lg:py-24 dark:border dark:bg-[oklch(0.135_0.006_262)]">
            <CtaTimeline />
            <div className="max-w-xl">
              <h2 className="text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">{l.cta.title}</h2>
              <p className="mt-4 text-lg text-white/65">{l.cta.body}</p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/register" className={buttonVariants({ variant: "brand", size: "lg", className: "group" })}>
                  {l.nav.startFree}
                  <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/join"
                  className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "text-white/80 hover:bg-white/10 hover:text-white dark:hover:bg-white/10")}
                >
                  {l.hero.secondary}
                </Link>
              </div>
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
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:ring-3 focus:ring-ring/50"
      >
        {l.nav.skip}
      </a>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span aria-hidden className="q-mark" />
          <span className="text-base font-semibold tracking-[-0.02em]">Qiravo</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">{l.nav.features}</a>
          <a href="#team" className="transition-colors hover:text-foreground">{t.nav.team}</a>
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

/** Four things that come built in. Each one is a real product behaviour. */
function Facts() {
  const { t } = useLanguage();
  const f = t.landing.facts;
  const items = [
    { icon: CalendarCheck2, title: f.f1t, body: f.f1b },
    { icon: Hash, title: f.f2t, body: f.f2b },
    { icon: UsersRound, title: f.f3t, body: f.f3b },
    { icon: Camera, title: f.f4t, body: f.f4b },
  ];

  return (
    <section aria-label={f.label} className="border-y">
      <ul className="mx-auto grid max-w-7xl gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="q-reveal bg-background px-5 py-7 sm:px-8 lg:py-9">
            <div className="flex items-start gap-2">
              <Icon aria-hidden className="mt-[0.1875rem] size-4 flex-shrink-0 text-brand" />
              <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h3>
            </div>
            <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ul>
    </section>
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
    <section aria-labelledby="verticals-title">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-6 sm:px-8 lg:pt-24 lg:pb-10">
        <h2 id="verticals-title" className="q-reveal max-w-xl text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
          {v.title}
        </h2>
        {/* Mobile: swipeable row. Desktop: five columns, even ones dropped for rhythm. */}
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:scroll-px-8 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {items.map((it) => (
            <li key={it.label} className="q-reveal w-[64%] flex-shrink-0 snap-start sm:w-[38%] lg:w-auto lg:even:mt-10">
              <figure className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={it.img}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 240px, (min-width: 1024px) 19vw, (min-width: 640px) 38vw, 64vw"
                  placeholder="blur"
                  className="object-cover"
                />
                {/* Scrim only under the caption, so the photo keeps its colour */}
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[oklch(0.16_0.01_262/0.8)] via-[oklch(0.16_0.01_262/0.35)] to-transparent px-4 pt-14 pb-4 text-[0.9375rem] leading-snug font-medium tracking-[-0.01em] text-white">
                  {it.label}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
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
    { title: h.s1t, body: h.s1b },
    { title: h.s2t, body: h.s2b },
    { title: h.s3t, body: h.s3b },
  ];
  const shotSizes = "(min-width: 1024px) 860px, 100vw";

  return (
    <section className="overflow-hidden border-t">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
        <div>
          <h2 className="q-reveal text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{h.title}</h2>
          {/* Steps hang off one hairline, numbered; the last step carries the signal colour */}
          <ol className="relative mt-10 space-y-8 before:absolute before:top-2 before:bottom-2 before:left-[0.9375rem] before:w-px before:bg-border">
            {steps.map(({ title, body }, i) => (
              <li key={title} className="q-reveal relative flex gap-5">
                <span
                  className={cn(
                    "relative flex size-8 flex-shrink-0 items-center justify-center rounded-full border font-mono text-[0.8125rem] font-medium",
                    i === steps.length - 1 ? "border-brand bg-brand text-brand-foreground" : "bg-background"
                  )}
                >
                  {i + 1}
                </span>
                <div className="pt-0.5">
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
    <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 lg:pt-28">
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
            <div className="mt-auto pt-8">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: plan.featured ? "brand" : "outline", size: "lg" }),
                  "w-full",
                  !plan.featured && "border-foreground/15 hover:border-foreground/30"
                )}
              >
                {t.landing.nav.startFree}
              </Link>
            </div>
          </div>
        ))}
      </div>

      <p className="q-reveal mt-6 text-sm text-muted-foreground">{p.note}</p>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/** Decorative: five lanes of bookings, one live in signal orange, with a "today" line. */
const ctaLanes: [number, number][][] = [
  [[6, 22], [34, 28], [70, 22]],
  [[4, 24], [40, 26], [72, 22]],
  [[12, 26], [44, 18], [68, 30]],
  [[2, 30], [38, 24], [70, 18]],
  [[16, 20], [42, 34], [82, 14]],
];

function CtaTimeline() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[52%] flex-col justify-center gap-3 pr-10 [mask-image:linear-gradient(to_right,transparent,black_40%)] lg:flex"
    >
      {ctaLanes.map((lane, r) => (
        <div key={r} className="relative h-8 border-b border-white/[0.06]">
          {lane.map(([left, width], i) => (
            <span
              key={i}
              className={cn(
                "absolute top-1 bottom-1 rounded-md",
                r === 1 && i === 1 ? "bg-brand" : "bg-white/[0.08]"
              )}
              style={{ left: `${left}%`, width: `${width}%` }}
            />
          ))}
        </div>
      ))}
      <span className="absolute top-[18%] bottom-[18%] left-[56%] w-px bg-brand/50" />
    </div>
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
        { label: t.nav.team, href: "#team" },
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
  ];

  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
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
      </div>
    </footer>
  );
}
