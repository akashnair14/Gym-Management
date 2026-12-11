import Link from "next/link";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  QrCode,
  CreditCard,
  Calendar,
  Settings,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/members", label: "Members", icon: Users },
  { href: "/kiosk", label: "Check-In Kiosk", icon: QrCode },
  { href: "/dashboard/plans", label: "Plans & Billing", icon: CreditCard },
  { href: "/dashboard/classes", label: "Classes", icon: Calendar },
  { href: "/dashboard/logs", label: "Logs & Errors", icon: Settings },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-zinc-800/80 bg-zinc-950">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-zinc-800/80">
          <Dumbbell className="h-5 w-5 text-emerald-400" />
          <span className="font-semibold tracking-tight text-white">
            GymFlow
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800/80 text-xs text-zinc-500">
          Branch: <span className="text-zinc-300 font-medium">Main Studio</span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-6">
          <h1 className="text-sm font-medium text-zinc-200">
            Owner Dashboard
          </h1>
          <div className="flex items-center gap-3">
            <Link
              href="/kiosk"
              className="rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
            >
              Open Kiosk
            </Link>
            <Link
              href="/dashboard/members"
              className="rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
            >
              Add Member
            </Link>
            <SignOutButton />
          </div>
        </header>

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
