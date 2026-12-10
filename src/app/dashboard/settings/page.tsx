"use client";

import { useState } from "react";
import { Building2, Shield, CreditCard, CheckCircle2 } from "lucide-react";
import { resolveLocaleFromTimezone } from "@/lib/locale";

type StaffMember = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "MANAGER" | "FRONT_DESK" | "TRAINER";
};

const INITIAL_STAFF: StaffMember[] = [
  { id: "s1", name: "Alex Rivera", email: "alex@ironpulse.com", role: "OWNER" },
  { id: "s2", name: "Vikram Rao", email: "vikram@ironpulse.com", role: "TRAINER" },
  { id: "s3", name: "Neha Sharma", email: "neha@ironpulse.com", role: "FRONT_DESK" },
];

export default function SettingsPage() {
  const [branchName, setBranchName] = useState("Main Studio");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [saved, setSaved] = useState(false);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<StaffMember["role"]>("FRONT_DESK");

  const localeConfig = resolveLocaleFromTimezone(timezone);

  function handleSaveBranch(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setStaff((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        name: inviteEmail.split("@")[0],
        email: inviteEmail.trim(),
        role: inviteRole,
      },
    ]);
    setInviteEmail("");
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          Settings
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Configure branch locale, team permissions, and Stripe Connect.
        </p>
      </div>

      {/* Branch & Locale */}
      <form
        onSubmit={handleSaveBranch}
        className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Building2 className="h-4 w-4 text-emerald-400" />
          Branch & Locale
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Branch Name
            </label>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Timezone (auto-resolves currency: {localeConfig.currency})
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (INR)</option>
              <option value="America/New_York">America/New_York (USD)</option>
              <option value="Europe/London">Europe/London (GBP)</option>
              <option value="Europe/Berlin">Europe/Berlin (EUR)</option>
              <option value="Asia/Dubai">Asia/Dubai (AED)</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
          >
            Save Branch Settings
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved
            </span>
          )}
        </div>
      </form>

      {/* Team & RBAC */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Shield className="h-4 w-4 text-emerald-400" />
          Team & Roles
        </div>

        <form onSubmit={handleInvite} className="flex flex-wrap gap-2">
          <input
            type="email"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="staff@ironpulse.com"
            className="flex-1 min-w-[200px] rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as StaffMember["role"])}
            className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="MANAGER">Manager</option>
            <option value="FRONT_DESK">Front Desk</option>
            <option value="TRAINER">Trainer</option>
          </select>
          <button
            type="submit"
            className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            Invite Staff
          </button>
        </form>

        <div className="divide-y divide-zinc-900 border-t border-zinc-900 pt-2">
          {staff.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <p className="font-medium text-zinc-200">{s.name}</p>
                <p className="text-xs text-zinc-500">{s.email}</p>
              </div>
              <span className="rounded border border-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                {s.role.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* SaaS & Stripe Connect */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CreditCard className="h-5 w-5 text-emerald-400 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-white">
              Stripe Connect & SaaS Plan
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Plan: <span className="text-zinc-200">Pro (14-day trial)</span> ·
              Webhook endpoint: <code className="text-zinc-300">/api/webhooks/stripe</code>
            </p>
          </div>
        </div>
        <span className="rounded bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
          Ready to Connect
        </span>
      </div>
    </div>
  );
}
