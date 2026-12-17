"use client";

import { LayoutDashboard, Menu, LogOut, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { superAdminLogout } from "@/app/actions/super-admin-auth";
import { SuperAdminNav, SuperAdminWordmark, saSurface } from "@/components/super-admin/sidebar";
import { cn } from "@/lib/utils";

interface SuperAdminHeaderProps {
  adminName: string;
  adminRole?: string;
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer";

export function SuperAdminHeader({ adminName, adminRole = "owner" }: SuperAdminHeaderProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b bg-background px-4 sm:px-6">
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetTrigger className={cn(iconButton, "-ml-1.5 md:hidden")} aria-label="Open navigation">
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="left" className={cn("w-72 gap-0 border-0 p-0", saSurface)}>
          <SheetTitle className="flex h-14 items-center px-5">
            <SuperAdminWordmark />
          </SheetTitle>
          <div className="flex-1 overflow-y-auto px-3 pt-3">
            <SuperAdminNav onNavigate={() => setDrawerOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <p className="text-sm text-muted-foreground">
        Platform admin
        <span className="ml-2 inline-flex h-6 items-center rounded-md border px-2 text-xs font-medium capitalize text-foreground">
          {adminRole}
        </span>
      </p>

      <div className="ml-auto flex items-center gap-1">
        <Link href="/dashboard" className={iconButton} title="My dashboard" aria-label="My dashboard">
          <LayoutDashboard className="size-[18px]" />
        </Link>

        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className={iconButton}
          aria-label="Toggle theme"
        >
          <Sun className="hidden size-[18px] dark:block" />
          <Moon className="size-[18px] dark:hidden" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger className="ml-1 flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer">
            <Avatar className="size-7">
              <AvatarFallback className="bg-foreground text-[0.6875rem] font-semibold text-background">
                {initials(adminName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-[0.8125rem] font-medium sm:block">{adminName}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-sm font-medium text-foreground">{adminName}</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <form action={superAdminLogout}>
              <button
                type="submit"
                className="relative flex w-full cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-sm text-destructive outline-none select-none hover:bg-destructive/10 focus:bg-destructive/10"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
