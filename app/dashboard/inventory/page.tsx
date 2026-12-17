"use client";

import { useState } from "react";
import { Plus, Search, Pencil, Trash2, Tag, Package } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/panel";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AssetCard } from "@/components/inventory/asset-card";
import { AssetFormDialog } from "@/components/inventory/asset-form-dialog";
import { CategoryFormDialog } from "@/components/inventory/category-form-dialog";
import { Asset, AssetStatus, Category } from "@/types";
import { useLanguage } from "@/contexts/language-context";
import { useIsStaff, useSession } from "@/contexts/session-context";

export default function InventoryPage() {
  const { t } = useLanguage();
  const isStaff = useIsStaff();
  const session = useSession();
  const canManageCategories = session?.role === "owner" || session?.role === "admin";
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<AssetStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const { data: assets = [], isLoading: loadingAssets } = useQuery<Asset[]>({
    queryKey: ["assets"],
    queryFn: () => fetch("/api/assets").then((r) => r.json()),
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => fetch("/api/categories").then((r) => r.json()),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Asset>) =>
      fetch("/api/assets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["assets"] }); toast.success("Asset created"); },
    onError: () => toast.error("Failed to create asset"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<Asset> & { id: string }) =>
      fetch(`/api/assets/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["assets"] }); toast.success("Asset updated"); },
    onError: () => toast.error("Failed to update asset"),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (data: { name: string; description: string }) =>
      fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categories"] }); toast.success("Category created"); },
    onError: () => toast.error("Failed to create category"),
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string; name: string; description: string }) =>
      fetch(`/api/categories/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categories"] }); toast.success("Category updated"); },
    onError: () => toast.error("Failed to update category"),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/categories/${id}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categories"] }); toast.success("Category deleted"); },
    onError: () => toast.error("Failed to delete category"),
  });

  const filtered = assets.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.serialNumber?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || a.categoryId === categoryFilter;
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  });

  const counts = {
    total: assets.length,
    available: assets.filter((a) => a.status === "available").length,
    rented: assets.filter((a) => a.status === "rented").length,
    maintenance: assets.filter((a) => a.status === "maintenance").length,
  };

  const subtitle = t.inventory.subtitle
    .replace("{total}", counts.total.toString())
    .replace("{available}", counts.available.toString())
    .replace("{rented}", counts.rented.toString())
    .replace("{maintenance}", counts.maintenance.toString());

  const filtersActive = search !== "" || categoryFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.inventory.title}
        subtitle={subtitle}
        action={!isStaff && (
          <Button onClick={() => { setEditingAsset(null); setDialogOpen(true); }}>
            <Plus className="size-4" /> {t.inventory.addAsset}
          </Button>
        )}
      />

      {canManageCategories && (
        <section aria-label={t.inventory.categories} className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-muted-foreground">
            <Tag aria-hidden className="size-3.5" />
            {t.inventory.categories}
          </span>
          {categories.length === 0 ? (
            <span className="text-[0.8125rem] text-muted-foreground">{t.inventory.noCategoriesHint}</span>
          ) : (
            categories.map((cat) => (
              <span key={cat.id} className="group/chip inline-flex h-7 items-center gap-1 rounded-md border bg-card pr-1 pl-2.5 text-[0.8125rem]">
                {cat.name}
                {cat.assetCount > 0 && <span className="text-xs text-muted-foreground tabular-nums">{cat.assetCount}</span>}
                <button
                  type="button"
                  aria-label={`${t.inventory.edit} ${cat.name}`}
                  onClick={() => { setEditingCategory(cat); setCategoryDialogOpen(true); }}
                  className="ml-0.5 inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  aria-label={`${t.common.delete} ${cat.name}`}
                  onClick={() => deleteCategoryMutation.mutate(cat.id)}
                  disabled={deleteCategoryMutation.isPending}
                  className="inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="size-3" />
                </button>
              </span>
            ))
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-muted-foreground"
            onClick={() => { setEditingCategory(null); setCategoryDialogOpen(true); }}
          >
            <Plus className="size-3.5" /> {t.inventory.addCategory}
          </Button>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">{t.inventory.searchPlaceholder}</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t.inventory.searchPlaceholder} className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <Select
          items={[{ value: "all", label: t.inventory.allCategories }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          value={categoryFilter}
          onValueChange={(v) => setCategoryFilter(v ?? "all")}>
          <SelectTrigger className="w-44" aria-label={t.inventory.category}>
            <SelectValue placeholder={t.inventory.category} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.inventory.allCategories}</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select items={{ all: t.inventory.allStatuses, available: t.status.asset.available, rented: t.status.asset.rented, maintenance: t.status.asset.maintenance, retired: t.status.asset.retired }} value={statusFilter} onValueChange={(v) => setStatusFilter((v ?? "all") as AssetStatus | "all")}>
          <SelectTrigger className="w-40" aria-label={t.common.status}>
            <SelectValue placeholder={t.common.status} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.inventory.allStatuses}</SelectItem>
            <SelectItem value="available">{t.status.asset.available}</SelectItem>
            <SelectItem value="rented">{t.status.asset.rented}</SelectItem>
            <SelectItem value="maintenance">{t.status.asset.maintenance}</SelectItem>
            <SelectItem value="retired">{t.status.asset.retired}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loadingAssets ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border bg-card">
              <Skeleton className="aspect-[16/10] rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="mt-4 h-5 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="rounded-xl border border-dashed">
          <EmptyState
            icon={Package}
            title={t.inventory.emptyTitle}
            body={t.inventory.emptyBody}
            action={!isStaff && (
              <Button onClick={() => { setEditingAsset(null); setDialogOpen(true); }}>
                <Plus className="size-4" /> {t.inventory.addAsset}
              </Button>
            )}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed">
          <EmptyState
            icon={Search}
            title={t.inventory.noMatchTitle}
            action={filtersActive && (
              <Button variant="outline" size="sm" onClick={() => { setSearch(""); setCategoryFilter("all"); setStatusFilter("all"); }}>
                {t.inventory.clearFilters}
              </Button>
            )}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onEdit={() => { setEditingAsset(asset); setDialogOpen(true); }}
            />
          ))}
        </div>
      )}

      <AssetFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        asset={editingAsset}
        categories={categories}
        onSave={(data) => {
          if (editingAsset) {
            updateMutation.mutate({ id: editingAsset.id, ...data });
          } else {
            createMutation.mutate(data);
          }
          setDialogOpen(false);
        }}
      />

      <CategoryFormDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        category={editingCategory}
        onSave={(data) => {
          if (editingCategory) {
            updateCategoryMutation.mutate({ id: editingCategory.id, ...data });
          } else {
            createCategoryMutation.mutate(data);
          }
          setCategoryDialogOpen(false);
        }}
      />
    </div>
  );
}
