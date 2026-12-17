"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  ToggleLeft,
  BarChart3,
  Megaphone,
  Settings,
  ClipboardList,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocalFlag } from "@/hooks/use-client-state";

const navGroups = [
  {
    label: "Platform",
    items: [
      { href: "/super-admin", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/super-admin/tenants", label: "Tenants", icon: Building2 },
      { href: "/super-admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Product",
    items: [
      { href: "/super-admin/plans", label: "Plans", icon: CreditCard },
      { href: "/super-admin/features", label: "Features", icon: ToggleLeft },
      { href: "/super-admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "Control",
    items: [
      { href: "/super-admin/settings", label: "Settings", icon: Settings },
      { href: "/super-admin/audit-logs", label: "Audit logs", icon: ClipboardList },
      { href: "/super-admin/admins", label: "Admins", icon: ShieldCheck },
    ],
  },
];

/** Ink surface in both themes: platform-admin context is always visually distinct. */
export const saSurface =
  "bg-[oklch(0.2_0.012_262)] text-[oklch(0.93_0.004_260)] dark:bg-[oklch(0.135_0.006_262)] [--q-mark-hole:oklch(0.2_0.012_262)] dark:[--q-mark-hole:oklch(0.135_0.006_262)]";

export function SuperAdminNav({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Super admin" className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.label}>
          {!collapsed && (
            <p className="px-2.5 pb-1.5 text-xs font-medium text-white/40">{group.label}</p>
          )}
          <div className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-9 items-center rounded-lg text-sm transition-colors duration-150",
                    collapsed ? "justify-center" : "gap-3 px-2.5",
                    active
                      ? cn(
                          "bg-white/10 font-medium text-white before:absolute before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-brand",
                          collapsed ? "before:-left-2.5" : "before:-left-3"
                        )
                      : "text-white/60 hover:bg-white/6 hover:text-white"
                  )}
                >
                  <Icon aria-hidden className="size-[18px] flex-shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function SuperAdminWordmark({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="q-mark q-mark-inverse" />
      {!collapsed && (
        <span className="flex items-baseline gap-2">
          <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-white">Qiravo</span>
          <span className="text-xs text-white/45">Admin</span>
        </span>
      )}
    </span>
  );
}

const COLLAPSE_KEY = "q-sa-sidebar-collapsed";

export function SuperAdminSidebar() {
  const [collapsed, setCollapsed] = useLocalFlag(COLLAPSE_KEY);

  const toggle = () => setCollapsed(!collapsed);

  return (
    <aside
      className={cn(
        "relative hidden h-dvh flex-shrink-0 flex-col transition-[width] duration-200 ease-(--ease-out) md:flex",
        saSurface,
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className={cn("flex h-14 items-center", collapsed ? "justify-center" : "px-5")}>
        <Link href="/super-admin" aria-label="Super admin overview">
          <SuperAdminWordmark collapsed={collapsed} />
        </Link>
      </div>

      <div className={cn("flex-1 overflow-y-auto pt-3", collapsed ? "px-2.5" : "px-3")}>
        <SuperAdminNav collapsed={collapsed} />
      </div>

      <div className={cn("pb-3", collapsed ? "px-2.5" : "px-3")}>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex h-8 w-full items-center rounded-lg text-white/50 transition-colors hover:bg-white/6 hover:text-white cursor-pointer",
            collapsed ? "justify-center" : "px-2.5"
          )}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
      </div>
    </aside>
  );
}
