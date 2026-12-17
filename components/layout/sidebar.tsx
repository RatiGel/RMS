"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  CalendarDays,
  Users,
  FileText,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useLocalFlag } from "@/hooks/use-client-state";
import { useLanguage } from "@/contexts/language-context";
import { useSubscription } from "@/contexts/subscription-context";
import { UpgradeDialog } from "@/components/subscription/upgrade-dialog";

export function Wordmark({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span aria-hidden className="q-mark" />
      {!collapsed && <span className="text-[0.9375rem] font-semibold tracking-[-0.02em]">Qiravo</span>}
      {collapsed && <span className="sr-only">Qiravo</span>}
    </span>
  );
}

/** Navigation list shared by the desktop rail and the mobile drawer. */
export function SidebarNav({
  collapsed = false,
  onNavigate,
  onLockedClick,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  onLockedClick: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { canAccessInvoices } = useSubscription();

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard, locked: false },
    { href: "/dashboard/inventory", label: t.nav.inventory, icon: Package, locked: false },
    { href: "/dashboard/bookings", label: t.nav.bookings, icon: CalendarDays, locked: false },
    { href: "/dashboard/customers", label: t.nav.customers, icon: Users, locked: false },
    { href: "/dashboard/invoices", label: t.nav.invoices, icon: FileText, locked: !canAccessInvoices },
  ];

  const itemBase =
    "group relative flex h-9 w-full items-center rounded-lg text-sm transition-colors duration-150 cursor-pointer";

  return (
    <nav aria-label="Main" className="space-y-0.5">
      {navItems.map(({ href, label, icon: Icon, locked }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
        const layout = collapsed ? "justify-center px-0" : "gap-3 px-2.5";

        if (locked) {
          return (
            <button
              key={href}
              type="button"
              onClick={onLockedClick}
              title={collapsed ? label : undefined}
              className={cn(itemBase, layout, "text-muted-foreground/60 hover:bg-sidebar-accent hover:text-muted-foreground")}
            >
              <Icon aria-hidden className="size-[18px] flex-shrink-0" />
              {!collapsed && <span className="flex-1 text-left">{label}</span>}
              {!collapsed && <Lock aria-label="Locked" className="size-3.5" />}
            </button>
          );
        }

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              itemBase,
              layout,
              active
                ? cn(
                    "bg-sidebar-accent font-medium text-foreground before:absolute before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-brand",
                    collapsed ? "before:-left-2.5" : "before:-left-3"
                  )
                : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"
            )}
          >
            <Icon aria-hidden className={cn("size-[18px] flex-shrink-0", active && "text-foreground")} />
            {!collapsed && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Plan status block at the foot of the sidebar. */
export function PlanBlock({ collapsed = false, onUpgrade }: { collapsed?: boolean; onUpgrade: () => void }) {
  const { t } = useLanguage();
  const { plan, trialDaysLeft, trialExpired } = useSubscription();
  const s = t.subscription;
  const name = plan === "pro" ? s.pro : plan === "starter" ? s.starter : s.trial;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={plan !== "pro" ? onUpgrade : undefined}
        title={name}
        className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-[0.6875rem] font-semibold text-muted-foreground uppercase hover:bg-sidebar-accent cursor-pointer"
      >
        {name.charAt(0)}
      </button>
    );
  }

  return (
    <div className="rounded-lg border bg-card px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.8125rem] font-medium">{name}</span>
        {plan === "trial" && trialDaysLeft !== null && (
          <span
            className={cn(
              "text-xs tabular-nums",
              trialExpired ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {trialExpired ? "0" : trialDaysLeft}d
          </span>
        )}
      </div>
      {plan !== "pro" && (
        <button
          type="button"
          onClick={onUpgrade}
          className="mt-1 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline cursor-pointer"
        >
          {s.upgradeNow}
        </button>
      )}
    </div>
  );
}

const COLLAPSE_KEY = "q-sidebar-collapsed";

export function Sidebar() {
  const [collapsed, setCollapsed] = useLocalFlag(COLLAPSE_KEY);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { plan } = useSubscription();

  const toggle = () => setCollapsed(!collapsed);

  return (
    <aside
      className={cn(
        "relative hidden h-dvh flex-shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-(--ease-out) md:flex",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className={cn("flex h-14 items-center", collapsed ? "justify-center" : "px-5")}>
        <Link href="/dashboard" aria-label="Qiravo dashboard">
          <Wordmark collapsed={collapsed} />
        </Link>
      </div>

      <div className={cn("flex-1 overflow-y-auto pt-3", collapsed ? "px-2.5" : "px-3")}>
        <SidebarNav collapsed={collapsed} onLockedClick={() => setUpgradeOpen(true)} />
      </div>

      <div className={cn("space-y-2 pb-3", collapsed ? "px-2.5" : "px-3")}>
        <PlanBlock collapsed={collapsed} onUpgrade={() => setUpgradeOpen(true)} />
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex h-8 w-full items-center rounded-lg text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer",
            collapsed ? "justify-center" : "gap-2 px-2.5"
          )}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} currentPlan={plan} />
    </aside>
  );
}
