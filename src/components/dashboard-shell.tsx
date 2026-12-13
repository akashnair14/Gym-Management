"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  QrCode,
  CreditCard,
  Calendar,
  Activity,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/members", label: "Members", icon: Users },
  { href: "/kiosk", label: "Check-In Kiosk", icon: QrCode },
  { href: "/dashboard/plans", label: "Plans & Billing", icon: CreditCard },
  { href: "/dashboard/classes", label: "Classes", icon: Calendar },
  { href: "/dashboard/logs", label: "Logs & Errors", icon: Activity },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {navItems.map((item) => {
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive
                ? "bg-zinc-900 text-white font-medium border-l-2 border-emerald-400"
                : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100"
            }`}
          >
            <item.icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? "text-emerald-400" : ""
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-zinc-800/80 bg-zinc-950">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-zinc-800/80">
          <Dumbbell className="h-5 w-5 text-emerald-400" />
          <span className="font-semibold tracking-tight text-white">
            GymFlow
          </span>
        </div>
        {navLinks}
        <div className="p-4 border-t border-zinc-800/80 text-xs text-zinc-500">
          Branch: <span className="text-zinc-300 font-medium">Main Studio</span>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-zinc-950 border-r border-zinc-800">
            <div className="flex h-16 items-center justify-between px-5 border-b border-zinc-800">
              <div className="flex items-center gap-2.5 font-semibold text-white">
                <Dumbbell className="h-5 w-5 text-emerald-400" />
                <span>GymFlow</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navLinks}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden rounded-md border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-sm font-medium text-zinc-200">
              Owner Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/kiosk"
              className="hidden sm:inline-flex rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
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

        <main className="flex-1 p-4 sm:p-6 pb-24 md:pb-6 max-w-6xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="fixed bottom-0 inset-x-0 z-40 flex md:hidden items-center justify-around border-t border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md px-2 py-2">
          {navItems.slice(0, 5).map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-md px-2.5 py-1 text-[11px] transition-transform active:scale-95 ${
                  isActive ? "text-emerald-400 font-medium" : "text-zinc-400"
                }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
