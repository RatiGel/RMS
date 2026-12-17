"use client";

import { useState } from "react";
import { Plus, Search, List, CalendarRange } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { BookingFormDialog } from "@/components/bookings/booking-form-dialog";
import { BookingCalendar } from "@/components/bookings/booking-calendar";
import { Segmented } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/panel";
import { Booking, BookingStatus, Asset, Customer } from "@/types";
import { formatDate } from "@/utils/format";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";

export default function BookingsPage() {
  const { t, locale } = useLanguage();
  const { formatCurrency } = useCurrency();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [view, setView] = useState<"list" | "calendar">("list");

  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: () => fetch("/api/bookings").then((r) => r.json()),
  });

  const { data: assets = [] } = useQuery<Asset[]>({
    queryKey: ["assets"],
    queryFn: () => fetch("/api/assets").then((r) => r.json()),
  });

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: () => fetch("/api/customers").then((r) => r.json()),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Booking>) =>
      fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? "Failed to create booking");
        return json;
      }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["bookings"] }); toast.success("Booking created"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = bookings.filter((b) => {
    const matchSearch =
      b.assetName.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title={t.bookings.title}
        subtitle={t.bookings.subtitle.replace("{total}", bookings.length.toString())}
        action={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" /> {t.bookings.newBooking}
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t.bookings.calendar.calendar}
          value={view}
          onChange={setView}
          options={[
            { value: "list", label: t.bookings.calendar.list, icon: List },
            { value: "calendar", label: t.bookings.calendar.calendar, icon: CalendarRange },
          ]}
        />
      </div>

      {view === "calendar" ? (
        isLoading ? (
          <Skeleton className="h-96 rounded-xl" />
        ) : (
          <BookingCalendar bookings={bookings} />
        )
      ) : (
      <>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">{t.bookings.searchPlaceholder}</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t.bookings.searchPlaceholder} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <Select items={{ all: t.bookings.allStatuses, draft: t.status.booking.draft, confirmed: t.status.booking.confirmed, active: t.status.booking.active, returned: t.status.booking.returned, cancelled: t.status.booking.cancelled }} value={statusFilter} onValueChange={(v) => setStatusFilter((v ?? "all") as BookingStatus | "all")}>
          <SelectTrigger className="w-44" aria-label={t.common.status}>
            <SelectValue placeholder={t.common.status} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.bookings.allStatuses}</SelectItem>
            <SelectItem value="draft">{t.status.booking.draft}</SelectItem>
            <SelectItem value="confirmed">{t.status.booking.confirmed}</SelectItem>
            <SelectItem value="active">{t.status.booking.active}</SelectItem>
            <SelectItem value="returned">{t.status.booking.returned}</SelectItem>
            <SelectItem value="cancelled">{t.status.booking.cancelled}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <Card className="py-0">
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">{t.table.asset}</TableHead>
                  <TableHead>{t.table.customer}</TableHead>
                  <TableHead>{t.table.startDate}</TableHead>
                  <TableHead>{t.table.endDate}</TableHead>
                  <TableHead className="text-right">{t.table.amount}</TableHead>
                  <TableHead className="text-right">{t.table.deposit}</TableHead>
                  <TableHead className="pr-5">{t.table.status}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="p-0">
                      <EmptyState icon={CalendarRange} title={t.bookings.noBookings} />
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-5 font-medium">{b.assetName}</TableCell>
                      <TableCell className="text-muted-foreground">{b.customerName}</TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">{formatDate(b.startDate, locale)}</TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">{formatDate(b.endDate, locale)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatCurrency(b.totalAmount)}</TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">{formatCurrency(b.depositAmount)}</TableCell>
                      <TableCell className="pr-5"><BookingStatusBadge status={b.status} /></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      </>
      )}

      <BookingFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        assets={assets}
        customers={customers}
        onSave={(data) => {
          createMutation.mutate(data);
          setDialogOpen(false);
        }}
      />
    </div>
  );
}

