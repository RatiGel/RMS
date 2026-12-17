"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Booking } from "@/types";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/utils/format";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";
import { Panel, PanelHeader, EmptyState } from "@/components/shared/panel";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RecentBookingsProps {
  bookings: Booking[];
}

export function RecentBookings({ bookings }: RecentBookingsProps) {
  const { t, locale } = useLanguage();
  const { formatCurrency } = useCurrency();
  return (
    <Panel>
      <PanelHeader
        title={t.dashboard.recentBookings}
        action={
          <Link href="/dashboard/bookings" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-mr-2 text-muted-foreground")}>
            {t.dashboard.viewAll}
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />
      {bookings.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={t.dashboard.noBookingsTitle}
          body={t.dashboard.noBookingsBody}
          action={
            <Link href="/dashboard/bookings" className={buttonVariants({ variant: "outline", size: "sm" })}>
              {t.nav.bookings}
            </Link>
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">{t.table.asset}</TableHead>
              <TableHead>{t.table.customer}</TableHead>
              <TableHead className="hidden md:table-cell">{t.table.start}</TableHead>
              <TableHead className="hidden md:table-cell">{t.table.end}</TableHead>
              <TableHead className="text-right">{t.table.amount}</TableHead>
              <TableHead className="pr-5">{t.table.status}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="max-w-[220px] truncate pl-5 font-medium">{b.assetName}</TableCell>
                <TableCell className="text-muted-foreground">{b.customerName}</TableCell>
                <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">{formatDate(b.startDate, locale)}</TableCell>
                <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">{formatDate(b.endDate, locale)}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{formatCurrency(b.totalAmount)}</TableCell>
                <TableCell className="pr-5"><BookingStatusBadge status={b.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Panel>
  );
}
