"use client";

import { Pencil, Package } from "lucide-react";
import { Asset } from "@/types";
import { AssetStatusBadge } from "@/components/shared/status-badge";
import { useCurrency } from "@/contexts/currency-context";
import { useLanguage } from "@/contexts/language-context";

interface AssetCardProps {
  asset: Asset;
  onEdit: () => void;
}

export function AssetCard({ asset, onEdit }: AssetCardProps) {
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-colors duration-150 hover:border-foreground/20">
      <div className="relative aspect-[16/10] overflow-hidden border-b bg-muted">
        {asset.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.imageUrl} alt={asset.name} loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground/50">
            <Package aria-hidden className="size-7" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{asset.name}</h3>
            <p className="mt-0.5 truncate text-[0.8125rem] text-muted-foreground">{asset.categoryName || " "}</p>
          </div>
          <AssetStatusBadge status={asset.status} />
        </div>

        {asset.description && (
          <p className="mt-2.5 line-clamp-2 text-[0.8125rem] text-muted-foreground">{asset.description}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-base leading-none font-semibold tabular-nums">
              {formatCurrency(asset.dailyRate)}
              <span className="ml-1 text-xs font-normal text-muted-foreground">/ {t.inventory.perDay}</span>
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">
              {t.inventory.deposit} {formatCurrency(asset.depositAmount)}
              {asset.serialNumber && <span className="ml-2 font-mono">{asset.serialNumber}</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`${t.inventory.edit} ${asset.name}`}
            className="inline-flex size-8 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 outline-none cursor-pointer"
          >
            <Pencil className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
