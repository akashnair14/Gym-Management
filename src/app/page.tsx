import Link from "next/link";
import {
  Dumbbell,
  QrCode,
  CreditCard,
  Building2,
  CalendarCheck,
  ArrowRight,
  Check,
} from "lucide-react";

const features = [
  {
    icon: Building2,
    title: "Multi-branch operations",
    description:
      "Manage one studio or multiple locations from a single owner account, with branch-level isolation and local timezones.",
  },
  {
    icon: QrCode,
    title: "QR check-in kiosk",
    description:
      "Members scan from their phone or front-desk tablet. Instant status verification for active, frozen, or past-due accounts.",
  },
  {
    icon: CreditCard,
    title: "Stripe Connect and POS",
    description:
      "Automate recurring memberships with Stripe Connect and record front-desk cash or card payments with an audit trail.",
  },
  {
    icon: CalendarCheck,
    title: "Class and trainer schedules",
    description:
      "Set class capacities, assign trainers, and automatically promote waitlisted members when spots open.",
  },
];

const tiers = [
  {
    name: "Starter",
    price: "$49",
    period: "/mo",
    desc: "For single-location gyms",
    perks: ["1 branch", "Up to 250 active members", "QR check-in kiosk"],
  },
  {
    name: "Pro",
    price: "$99",
    period: "/mo",
    desc: "For growing fitness brands",
    perks: [
      "Up to 5 branches",
      "Unlimited members",
      "Stripe Connect and POS",
    ],
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "For multi-city franchises",
    perks: [
      "Unlimited branches",
      "Dedicated onboarding",
      "Custom API integrations",
    ],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-white">
            <Dumbbell className="h-5 w-5 text-emerald-400" />
            <span>GymFlow</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              href="/sign-in"
              className="text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-md bg-emerald-500 px-3.5 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
            >
              Start free trial
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pt-24 pb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-400 mb-4">
              Gym Management Software
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl leading-[1.12]">
              Member billing, QR check-ins, and multi-branch scheduling in one place.
            </h1>
            <p className="mt-5 text-base text-zinc-400 leading-relaxed max-w-xl">
              Built for gym owners and front-desk teams. Track memberships,
              collect recurring payments, and run daily check-ins without
              spreadsheets.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                Create gym account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex items-center rounded-md border border-zinc-800 bg-zinc-900/50 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
              >
                Owner sign in
              </Link>
            </div>
          </div>

          {/* Product Preview */}
          <div className="mt-14 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-4 text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">
                Main Studio · Owner Dashboard
              </span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-400 font-medium">
                Live Preview
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { label: "Monthly Revenue", value: "₹2,48,500" },
                { label: "Active Members", value: "161" },
                { label: "Today Check-Ins", value: "48" },
                { label: "Expiring (7d)", value: "6" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-4"
                >
                  <p className="text-xs text-zinc-400">{stat.label}</p>
                  <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-zinc-900 bg-zinc-950">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="grid gap-px bg-zinc-800/70 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-800/70 rounded-lg overflow-hidden">
              {features.map((f) => (
                <div key={f.title} className="bg-zinc-950 p-6">
                  <f.icon className="h-5 w-5 text-emerald-400 mb-4" />
                  <h2 className="text-sm font-semibold text-white mb-2">
                    {f.title}
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="border-t border-zinc-900">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-10">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Pricing
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                14-day free trial on all plans. No setup fees.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {tiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-lg border p-6 ${
                    tier.featured
                      ? "border-emerald-500/60 bg-zinc-900/60"
                      : "border-zinc-800 bg-zinc-950"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-zinc-200">
                        {tier.name}
                      </h3>
                      {tier.featured && (
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-3xl font-semibold tracking-tight text-white tabular-nums">
                        {tier.price}
                      </span>
                      {tier.period && (
                        <span className="text-sm text-zinc-400">
                          {tier.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">{tier.desc}</p>
                    <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
                      {tier.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href="/sign-up"
                    className={`mt-8 block w-full rounded-md py-2 text-center text-sm font-medium transition-colors ${
                      tier.featured
                        ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                        : "border border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:bg-zinc-900"
                    }`}
                  >
                    Get started
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
