"use client";

import {
  Search,
  UserCircle,
  Settings,
  UsersRound,
  Lock,
  ShieldCheck,
  Menu,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/contexts/language-context";
import { NotificationBell } from "@/components/layout/notification-bell";
import { useCurrency, Currency } from "@/contexts/currency-context";
import { Locale } from "@/lib/i18n/translations";
import { logout } from "@/app/actions/auth";
import { useSubscription } from "@/contexts/subscription-context";
import { useSession } from "@/contexts/session-context";
import { UpgradeDialog } from "@/components/subscription/upgrade-dialog";
import { SidebarNav, PlanBlock, Wordmark } from "@/components/layout/sidebar";

const localeLabels: Record<Locale, string> = { en: "English", ka: "ქართული", ru: "Русский" };
const localeShort: Record<Locale, string> = { en: "EN", ka: "KA", ru: "RU" };
const currencyLabels: Record<Currency, string> = { USD: "USD $", GEL: "GEL ₾" };
const currencySymbol: Record<Currency, string> = { USD: "$", GEL: "₾" };

interface HeaderProps {
  userName?: string;
  orgName?: string;
  avatarUrl?: string;
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

const iconButton =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer";

export function Header({ userName = "User", orgName = "My Organization", avatarUrl }: HeaderProps) {
  const { t, locale, setLocale } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const { setTheme, theme } = useTheme();
  const { plan, canAccessTeam } = useSubscription();
  const session = useSession();
  const router = useRouter();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="flex h-14 flex-shrink-0 items-center gap-2 border-b bg-background px-4 sm:px-6">
      {/* Mobile navigation drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetTrigger className={`${iconButton} -ml-1.5 md:hidden`} aria-label="Open navigation">
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
          <SheetTitle className="flex h-14 items-center px-5">
            <Wordmark />
          </SheetTitle>
          <div className="flex-1 overflow-y-auto px-3 pt-3">
            <SidebarNav
              onNavigate={() => setDrawerOpen(false)}
              onLockedClick={() => {
                setDrawerOpen(false);
                setUpgradeOpen(true);
              }}
            />
          </div>
          <div className="p-3">
            <PlanBlock onUpgrade={() => { setDrawerOpen(false); setUpgradeOpen(true); }} />
          </div>
        </SheetContent>
      </Sheet>
      <Link href="/dashboard" className="rounded-md md:hidden" aria-label="Qiravo">
        <Wordmark />
      </Link>

      {/* Search */}
      <div className="hidden max-w-sm flex-1 sm:block">
        <label className="relative block">
          <span className="sr-only">{t.header.searchPlaceholder}</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t.header.searchPlaceholder}
            className="h-9 border-transparent bg-muted pl-9 focus-visible:border-input focus-visible:bg-card"
          />
        </label>
      </div>

      <div className="ml-auto flex items-center gap-1">
        {session?.role === "super_admin" && (
          <Link href="/super-admin" className={iconButton} title="Super admin" aria-label="Super admin">
            <ShieldCheck className="size-[18px]" />
          </Link>
        )}

        <NotificationBell />

        {/* Preferences: language, currency, theme */}
        <DropdownMenu>
          <DropdownMenuTrigger className={iconButton} aria-label={t.nav.settings}>
            <SlidersHorizontal className="size-4" />
            <span className="hidden font-mono text-xs sm:inline">
              {localeShort[locale]} {currencySymbol[currency]}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">{t.settings.language}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
                {(Object.keys(localeLabels) as Locale[]).map((loc) => (
                  <DropdownMenuRadioItem key={loc} value={loc}>
                    {localeLabels[loc]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">{t.settings.currency}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                {(Object.keys(currencyLabels) as Currency[]).map((c) => (
                  <DropdownMenuRadioItem key={c} value={c}>
                    {currencyLabels[c]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">{t.settings.appearance}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={(v) => setTheme(String(v))}>
                <DropdownMenuRadioItem value="light">{t.settings.light}</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">{t.settings.dark}</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger className="ml-1 flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer">
            <Avatar className="size-7">
              <AvatarImage src={avatarUrl} alt={userName} />
              <AvatarFallback className="bg-foreground text-[0.6875rem] font-semibold text-background">
                {initials(userName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left lg:flex lg:flex-col">
              <span className="text-[0.8125rem] leading-none font-medium">{userName}</span>
              <span className="mt-1 max-w-[140px] truncate text-xs leading-none text-muted-foreground">{orgName}</span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">{userName}</span>
                <span className="truncate text-xs font-normal text-muted-foreground">{orgName}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
                <UserCircle className="size-4" />
                {t.header.profile}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                <Settings className="size-4" />
                {t.nav.settings}
              </DropdownMenuItem>
              {!canAccessTeam ? (
                <DropdownMenuItem onClick={() => setUpgradeOpen(true)} className="text-muted-foreground">
                  <UsersRound className="size-4" />
                  <span className="flex-1">{t.nav.team}</span>
                  <Lock className="size-3.5" />
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => router.push("/dashboard/team")}>
                  <UsersRound className="size-4" />
                  {t.nav.team}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <form action={logout}>
              <button
                type="submit"
                className="relative flex w-full cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-sm text-destructive outline-none select-none hover:bg-destructive/10 focus:bg-destructive/10"
              >
                <LogOut className="size-4" />
                {t.header.signOut}
              </button>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} currentPlan={plan} />
    </header>
  );
}
