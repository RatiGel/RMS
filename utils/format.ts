import type { Locale } from "@/lib/i18n/translations";
import { formatShortDate } from "@/lib/i18n/dates";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(dateStr: string, locale: Locale = "en"): string {
  return formatShortDate(new Date(dateStr), locale);
}

export function daysBetween(start: string, end: string): number {
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
