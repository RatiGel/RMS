import { CloudOff, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Bordered container for dashboard sections. Flat: border, no shadow. */
export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("overflow-hidden rounded-xl border bg-card", className)} {...props} />;
}

export function PanelHeader({
  title,
  meta,
  action,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-12 items-center justify-between gap-3 border-b px-5 py-2.5", className)}>
      <div className="flex min-w-0 items-baseline gap-2.5">
        <h2 className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h2>
        {meta && <span className="text-[0.8125rem] text-muted-foreground">{meta}</span>}
      </div>
      {action}
    </div>
  );
}

/** Empty state: what is missing, and how to fill it. */
export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      {Icon && (
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg border bg-card text-muted-foreground">
          <Icon className="size-[18px]" />
        </div>
      )}
      <p className="text-sm font-medium">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[0.8125rem] text-muted-foreground">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Load failure with a retry. Pair with react-query's isError + refetch. */
export function ErrorState({
  title,
  body,
  retryLabel,
  onRetry,
  className,
}: {
  title: string;
  body?: string;
  retryLabel: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center rounded-xl border bg-card px-6 py-16 text-center", className)}>
      <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-destructive/25 bg-destructive/8 text-destructive">
        <CloudOff aria-hidden className="size-[18px]" />
      </div>
      <p className="text-sm font-medium">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[0.8125rem] text-muted-foreground">{body}</p>}
      <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
        <RotateCw aria-hidden className="size-3.5" />
        {retryLabel}
      </Button>
    </div>
  );
}
