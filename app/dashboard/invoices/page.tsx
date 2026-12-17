"use client";

import { useState } from "react";
import { Plus, Search, Eye, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";
import { InvoiceDetailDialog } from "@/components/invoices/invoice-detail-dialog";
import { CreateInvoiceDialog } from "@/components/invoices/create-invoice-dialog";
import { Booking, Invoice, InvoiceStatus } from "@/types";
import { formatDate } from "@/utils/format";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";

export default function InvoicesPage() {
  const { t, locale } = useLanguage();
  const { formatCurrency } = useCurrency();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: () => fetch("/api/invoices").then((r) => r.json()),
  });

  const { data: bookings = [] } = useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: () => fetch("/api/bookings").then((r) => r.json()),
  });

  const createMutation = useMutation({
    mutationFn: (data: object) =>
      fetch("/api/invoices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? "Failed to create invoice");
        return json;
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success(t.invoices.invoiceCreated);
      setCreateOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = invoices.filter((inv) => {
    const matchSearch =
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.assetName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totals = {
    total: invoices.reduce((s, i) => s + i.total, 0),
    paid: invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0),
    outstanding: invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + (i.total - i.paidAmount), 0),
  };

  const subtitle = t.invoices.subtitle
    .replace("{total}", formatCurrency(totals.total))
    .replace("{paid}", formatCurrency(totals.paid))
    .replace("{outstanding}", formatCurrency(totals.outstanding));

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileText}
        title={t.invoices.title}
        subtitle={subtitle}
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" /> {t.invoices.newInvoice}
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t.invoices.searchPlaceholder} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select items={{ all: t.invoices.allStatuses, unpaid: t.status.invoice.unpaid, partial: t.status.invoice.partial, paid: t.status.invoice.paid, overdue: t.status.invoice.overdue }} value={statusFilter} onValueChange={(v) => setStatusFilter(v as InvoiceStatus | "all")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t.common.status} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.invoices.allStatuses}</SelectItem>
            <SelectItem value="unpaid">{t.status.invoice.unpaid}</SelectItem>
            <SelectItem value="partial">{t.status.invoice.partial}</SelectItem>
            <SelectItem value="paid">{t.status.invoice.paid}</SelectItem>
            <SelectItem value="overdue">{t.status.invoice.overdue}</SelectItem>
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
                <TableRow>
                  <TableHead>{t.table.invoiceNo}</TableHead>
                  <TableHead>{t.table.customer}</TableHead>
                  <TableHead>{t.table.asset}</TableHead>
                  <TableHead>{t.table.total}</TableHead>
                  <TableHead>{t.table.paid}</TableHead>
                  <TableHead>{t.table.balance}</TableHead>
                  <TableHead>{t.table.dueDate}</TableHead>
                  <TableHead>{t.table.status}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-12">{t.invoices.noInvoices}</TableCell>
                  </TableRow>
                ) : (
                  filtered.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium font-mono text-sm">{inv.invoiceNumber}</TableCell>
                      <TableCell className="text-muted-foreground">{inv.customerName}</TableCell>
                      <TableCell className="text-muted-foreground">{inv.assetName}</TableCell>
                      <TableCell className="font-medium tabular-nums">{formatCurrency(inv.total)}</TableCell>
                      <TableCell className="text-success tabular-nums">{formatCurrency(inv.paidAmount)}</TableCell>
                      <TableCell className={inv.total - inv.paidAmount > 0 ? "text-destructive font-medium tabular-nums" : "text-muted-foreground"}>
                        {formatCurrency(inv.total - inv.paidAmount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">{formatDate(inv.dueDate, locale)}</TableCell>
                      <TableCell><InvoiceStatusBadge status={inv.status} /></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedInvoice(inv)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <InvoiceDetailDialog
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      <CreateInvoiceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        bookings={bookings}
        onSave={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </div>
  );
}
