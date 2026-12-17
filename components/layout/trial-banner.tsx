"use client";

import { useState } from "react";
import { X, AlertTriangle, Clock } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { useSubscription } from "@/contexts/subscription-context";
import { UpgradeDialog } from "@/components/subscription/upgrade-dialog";

export function TrialBanner() {
  const { t } = useLanguage();
  const { plan, trialDaysLeft, trialExpired, isLoading } = useSubscription();
  const [dismissed, setDismissed] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const s = t.subscription;

  if (isLoading || plan !== "trial" || dismissed) return null;

  const isExpired = trialExpired;

  return (
    <>
      <div
        role="status"
        className={`flex items-center justify-between gap-3 border-b px-4 py-2 text-[0.8125rem] sm:px-6 ${
          isExpired ? "bg-destructive/8 text-destructive" : "bg-warning/10 text-foreground"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isExpired ? (
            <AlertTriangle aria-hidden className="size-4 shrink-0" />
          ) : (
            <Clock aria-hidden className="size-4 shrink-0 text-warning-ink" />
          )}
          <span className="truncate">
            {isExpired
              ? s.trialExpired
              : s.trialBannerDays.replace("{n}", String(trialDaysLeft))}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setUpgradeOpen(true)}
            className="rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background transition-opacity hover:opacity-85 cursor-pointer"
          >
            {s.upgradeNow}
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label={s.dismiss}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        currentPlan="trial"
      />
    </>
  );
}
