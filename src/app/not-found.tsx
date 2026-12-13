import Link from "next/link";
import { Dumbbell, ArrowLeft, LayoutDashboard } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-md w-full text-center space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-bold text-xl text-white hover:opacity-90 transition-opacity"
        >
          <Dumbbell className="h-6 w-6 text-emerald-400" />
          <span>GymFlow</span>
        </Link>

        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            404 — Page Not Found
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-slate-400">
            The link may be broken or the page may have been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
