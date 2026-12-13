"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Search,
  ChevronUp,
  ArrowLeft,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { QuickActionFab } from "@/components/ui-interactions";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/members", label: "Members", icon: Users },
  { href: "/kiosk", label: "Check-In Kiosk", icon: QrCode },
  { href: "/dashboard/plans", label: "Plans & Billing", icon: CreditCard },
  { href: "/dashboard/classes", label: "Classes", icon: Calendar },
  { href: "/dashboard/logs", label: "Logs & Errors", icon: Activity },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const tabItems = navItems.slice(0, 5);

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // 7. Side drawer that pushes the screen over
  const [mobileOpen, setMobileOpen] = useState(false);

  // 1 & 9. Scroll-aware shrinking tab bar & shrinking big title
  const [scrollY, setScrollY] = useState(0);
  const isCompact = scrollY > 40;

  // 3. Bottom bar that grows up into the menu
  const [bottomMenuOpen, setBottomMenuOpen] = useState(false);

  // 5. Tab icon that animates when tapped
  const [tappedHref, setTappedHref] = useState<string | null>(null);

  // 6. Search at the bottom by your thumb
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // 8. Press and hold a tab for shortcuts
  const [shortcutTab, setShortcutTab] = useState<string | null>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 4 & 10. Touch tracking for swipe between tabs & swipe back
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeNav =
    navItems.find((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href)
    ) ?? navItems[0];

  const filteredNavItems = navItems.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleTabTap = (href: string) => {
    setTappedHref(href);
    setBottomMenuOpen(false);
    setShortcutTab(null);
    setTimeout(() => setTappedHref(null), 320);
  };

  const startLongPress = (href: string) => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      setShortcutTab(href);
    }, 450);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    const startX = touchStart.current.x;
    touchStart.current = null;

    // Ignore mostly vertical scrolls
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    // 10. Swipe back from left edge / anywhere
    if (startX <= 36 && dx > 70) {
      router.back();
      return;
    }

    // 4. Swipe sideways between tabs
    const currentIndex = tabItems.findIndex((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href)
    );
    if (currentIndex === -1) return;

    if (dx < -70 && currentIndex < tabItems.length - 1) {
      router.push(tabItems[currentIndex + 1].href);
    } else if (dx > 70 && currentIndex > 0) {
      router.push(tabItems[currentIndex - 1].href);
    }
  };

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
    <div className="min-h-svh bg-zinc-950 text-zinc-100 flex overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-zinc-800/80 bg-zinc-950 shrink-0">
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

      {/* 7. Mobile Side Drawer that pushes the screen over */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-zinc-950 border-r border-zinc-800 transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-zinc-800">
          <div className="flex items-center gap-2.5 font-semibold text-white">
            <Dumbbell className="h-5 w-5 text-emerald-400" />
            <span>GymFlow</span>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="text-zinc-400 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {navLinks}
      </aside>

      {/* Main Content Wrapper (shifts right when mobile drawer opens) */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-transform duration-300 ease-out ${
          mobileOpen ? "translate-x-64 md:translate-x-0" : "translate-x-0"
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Sticky Top Bar with shrinking title */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden rounded-md border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
              aria-label="Toggle menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              onClick={() => router.back()}
              className="md:hidden rounded-md border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            {/* 9. Compact title fades in as big title scrolls away */}
            <h1
              className={`text-sm font-semibold text-zinc-100 transition-all duration-200 ${
                isCompact
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1 pointer-events-none"
              }`}
            >
              {activeNav.label}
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

        <main className="flex-1 p-4 sm:p-6 pb-32 md:pb-6 max-w-6xl w-full mx-auto">
          {/* 9. Big Title that shrinks into the top bar */}
          <div
            className={`mb-5 transition-all duration-200 origin-left ${
              isCompact
                ? "opacity-0 scale-95 h-0 mb-0 overflow-hidden"
                : "opacity-100 scale-100"
            }`}
          >
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {activeNav.label}
            </h2>
          </div>

          {children}
        </main>

        {/* 8. Long-press Tab Shortcut Popover */}
        {shortcutTab && (
          <div
            className="fixed bottom-24 inset-x-4 z-50 mx-auto max-w-xs rounded-2xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-2xl backdrop-blur-xl md:hidden"
            onClick={() => setShortcutTab(null)}
          >
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-400">
              <span>Quick Shortcuts</span>
              <button onClick={() => setShortcutTab(null)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/dashboard/members"
                className="rounded-lg bg-zinc-800/80 px-2.5 py-2 text-xs text-zinc-100 hover:bg-zinc-800"
              >
                + Add Member
              </Link>
              <Link
                href="/kiosk"
                className="rounded-lg bg-zinc-800/80 px-2.5 py-2 text-xs text-zinc-100 hover:bg-zinc-800"
              >
                Open Kiosk
              </Link>
              <Link
                href="/dashboard/classes"
                className="rounded-lg bg-zinc-800/80 px-2.5 py-2 text-xs text-zinc-100 hover:bg-zinc-800"
              >
                Today&apos;s Classes
              </Link>
              <Link
                href="/dashboard/settings"
                className="rounded-lg bg-zinc-800/80 px-2.5 py-2 text-xs text-zinc-100 hover:bg-zinc-800"
              >
                Settings
              </Link>
            </div>
          </div>
        )}

        {/* 1, 2, 3, 5, 6. Mobile Floating Pill Tab Bar (shrinks on scroll, grows into menu, bottom search, animated icons) */}
        <div className="fixed bottom-4 inset-x-3 z-40 mx-auto max-w-md md:hidden">
          <div
            className={`overflow-hidden border border-zinc-800/90 bg-zinc-950/90 backdrop-blur-xl shadow-2xl transition-all duration-300 ${
              bottomMenuOpen || searchOpen ? "rounded-3xl" : "rounded-full"
            }`}
          >
            {/* 3. Expanded Menu growing up from the bottom bar */}
            {bottomMenuOpen && (
              <div className="border-b border-zinc-800/80 p-3 space-y-1">
                <div className="flex items-center justify-between px-2 pb-1 text-xs font-medium text-zinc-400">
                  <span>All Sections</span>
                  <button
                    onClick={() => setBottomMenuOpen(false)}
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => handleTabTap(item.href)}
                      className="flex items-center gap-2 rounded-xl bg-zinc-900/70 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800"
                    >
                      <item.icon className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Search at the bottom by your thumb */}
            {searchOpen && (
              <div className="border-b border-zinc-800/80 p-3 space-y-2">
                <div className="flex items-center gap-2 rounded-xl bg-zinc-900 px-3 py-2">
                  <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Jump to page..."
                    autoFocus
                    className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                  />
                  <button
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {searchQuery.trim() && (
                  <div className="flex flex-wrap gap-1.5">
                    {filteredNavItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                          handleTabTap(item.href);
                        }}
                        className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-emerald-500 hover:text-zinc-950"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Main Floating Pill Row */}
            <nav
              className={`flex items-center justify-around transition-all duration-200 ${
                isCompact ? "px-2 py-1.5" : "px-3 py-2.5"
              }`}
            >
              {tabItems.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                const isTapped = tappedHref === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => handleTabTap(item.href)}
                    onTouchStart={() => startLongPress(item.href)}
                    onTouchEnd={cancelLongPress}
                    onTouchMove={cancelLongPress}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setShortcutTab(item.href);
                    }}
                    className={`relative flex flex-col items-center gap-0.5 rounded-full px-2.5 py-1 text-[10px] transition-all duration-300 ${
                      isActive
                        ? "text-emerald-400 font-medium bg-emerald-500/15 scale-105"
                        : "text-zinc-400"
                    }`}
                  >
                    {/* 5. Animated icon on tap */}
                    <item.icon
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isTapped ? "scale-125 -translate-y-0.5" : "scale-100"
                      }`}
                    />
                    {/* 1. Labels hide when shrunk on scroll */}
                    <span
                      className={`transition-all duration-200 overflow-hidden ${
                        isCompact ? "max-h-0 opacity-0" : "max-h-4 opacity-100"
                      }`}
                    >
                      {item.label.split(" ")[0]}
                    </span>
                  </Link>
                );
              })}

              {/* 6. Thumb Search Toggle */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  setBottomMenuOpen(false);
                }}
                className={`flex flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] ${
                  searchOpen ? "text-emerald-400" : "text-zinc-400"
                }`}
                aria-label="Search navigation"
              >
                <Search className="h-4 w-4" />
                {!isCompact && <span>Search</span>}
              </button>

              {/* 3. Expand Bottom Menu Toggle */}
              <button
                type="button"
                onClick={() => {
                  setBottomMenuOpen((prev) => !prev);
                  setSearchOpen(false);
                }}
                className={`flex flex-col items-center gap-0.5 rounded-full px-2 py-1 text-[10px] ${
                  bottomMenuOpen ? "text-emerald-400" : "text-zinc-400"
                }`}
                aria-label="Expand menu"
              >
                <ChevronUp
                  className={`h-4 w-4 transition-transform duration-200 ${
                    bottomMenuOpen ? "rotate-180" : ""
                  }`}
                />
                {!isCompact && <span>More</span>}
              </button>
            </nav>
          </div>
        </div>

        {/* 8. Plus button that opens three quick actions */}
        <QuickActionFab />
      </div>
    </div>
  );
}
