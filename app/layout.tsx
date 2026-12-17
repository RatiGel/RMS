import type { Metadata } from "next";
import { Onest, Geist_Mono, Noto_Sans_Georgian } from "next/font/google";
import { LanguageProvider } from "@/contexts/language-context";
import { CurrencyProvider } from "@/contexts/currency-context";
import { Providers } from "@/app/providers";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Onest covers Latin + full Cyrillic (ru). Noto Sans Georgian sits second in the
// stack so ka text renders in a designed face. Geist Mono is for codes and IDs.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const georgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Qiravo · Rental management",
  description: "Inventory, bookings, customers and invoices for rental businesses, in one workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${onest.variable} ${georgian.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>
          <LanguageProvider>
            <CurrencyProvider>
              {children}
              <Toaster richColors position="top-right" />
            </CurrencyProvider>
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  );
}
