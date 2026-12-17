import Link from "next/link";

// Real product facts only: plans, currencies and languages that exist in the app.
const facts = [
  { k: "Inventory", v: "Assets, categories, daily rates, deposits" },
  { k: "Bookings", v: "Availability checks, month and timeline calendar" },
  { k: "Invoicing", v: "Auto-numbered invoices, partial payments, overdue tracking" },
  { k: "Local", v: "GEL and USD, English, Georgian and Russian" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Ink panel: same surface in both themes */}
      <aside className="relative hidden flex-col justify-between bg-[oklch(0.2_0.012_262)] px-12 py-10 text-[oklch(0.93_0.004_260)] [--q-mark-hole:oklch(0.2_0.012_262)] lg:flex dark:bg-[oklch(0.135_0.006_262)] dark:[--q-mark-hole:oklch(0.135_0.006_262)]">
        <Link href="/" className="inline-flex w-fit items-center gap-2">
          <span aria-hidden className="q-mark q-mark-inverse" />
          <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-white">Qiravo</span>
        </Link>

        <div className="max-w-md">
          <h1 className="text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-white">
            Run the rental desk from one screen.
          </h1>
          <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.k} className="border-t border-white/12 pt-3">
                <dt className="text-sm font-medium text-white">{f.k}</dt>
                <dd className="mt-1 text-[0.8125rem] leading-relaxed text-white/55">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-xs text-white/40">&copy; {new Date().getFullYear()} Qiravo</p>
      </aside>

      {/* Form */}
      <main className="flex min-h-dvh flex-col bg-background">
        <div className="flex h-14 items-center px-6 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2">
            <span aria-hidden className="q-mark" />
            <span className="text-[0.9375rem] font-semibold tracking-[-0.02em]">Qiravo</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
