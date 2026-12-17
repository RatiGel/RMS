"use client";

import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Booking } from "@/types";

export function NotificationBell() {
  const router = useRouter();

  const { data: bookings = [] } = useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: () => fetch("/api/bookings").then((r) => r.json()),
  });

  const activeCount = bookings.filter(
    (b) => b.status === "active" || b.status === "confirmed"
  ).length;

  const recent = bookings.slice(0, 5);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={activeCount > 0 ? `Bookings, ${activeCount} open` : "Bookings"}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer"
      >
        <Bell className="size-[18px]" />
        {activeCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[0.625rem] font-semibold text-brand-foreground tabular-nums">
            {activeCount > 9 ? "9+" : activeCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Recent Bookings</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {recent.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">
              No bookings yet
            </p>
          ) : (
            recent.map((b) => (
              <DropdownMenuItem
                key={b.id}
                onClick={() => router.push("/dashboard/bookings")}
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-medium truncate">{b.assetName}</span>
                  <span className="text-xs text-muted-foreground truncate">
                    {b.customerName}, <span className="font-mono">{b.startDate} - {b.endDate}</span>
                  </span>
                </div>
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => router.push("/dashboard/bookings")}
            className="justify-center font-medium"
          >
            View all bookings
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
