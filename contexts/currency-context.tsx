"use client";

import { createContext, useContext, useState, useMemo, ReactNode } from "react";

export type Currency = "USD" | "GEL";

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  currencySymbol: string;
  formatCurrency: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const CURRENCY_CONFIG: Record<Currency, { symbol: string }> = {
  USD: { symbol: "$" },
  GEL: { symbol: "₾" },
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/**
 * Deterministic money format. Chrome has no ka-GE locale data (it prints "GEL 8,420"),
 * Node does ("8 420 ₾"), so GEL is built by hand in the Georgian convention: "8 420 ₾".
 */
export function formatMoney(amount: number, currency: Currency): string {
  if (currency === "USD") return usd.format(amount);
  return `${grouped.format(amount).replace(/,/g, "\u00a0")}\u00a0₾`;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("GEL");

  const value = useMemo(() => {
    const { symbol } = CURRENCY_CONFIG[currency];
    return {
      currency,
      setCurrency,
      currencySymbol: symbol,
      formatCurrency: (amount: number) => formatMoney(amount, currency),
    };
  }, [currency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
