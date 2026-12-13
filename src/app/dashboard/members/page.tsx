"use client";

import { useState } from "react";
import {
  Search,
  UserPlus,
  QrCode,
  Snowflake,
  Play,
  Bell,
  X,
} from "lucide-react";
import {
  filterMembers,
  toggleFreezeStatus,
  generateQrToken,
  type MemberItem,
  type MemberStatus,
} from "@/lib/members";

const INITIAL_MEMBERS: MemberItem[] = [
  {
    id: "1",
    name: "Maya Lin",
    email: "maya@ironpulse.com",
    phone: "+91 98765 43210",
    planName: "Pro Monthly",
    status: "ACTIVE",
    qrToken: "GYM-8492A1",
    expiresAt: "2026-12-28",
  },
  {
    id: "2",
    name: "Jordan Vance",
    email: "jordan@ironpulse.com",
    phone: "+91 98111 22334",
    planName: "Annual All-Access",
    status: "ACTIVE",
    qrToken: "GYM-3910B4",
    expiresAt: "2027-06-01",
  },
  {
    id: "3",
    name: "Samir Patel",
    email: "samir@ironpulse.com",
    phone: "+91 91234 56789",
    planName: "Starter Monthly",
    status: "PAST_DUE",
    qrToken: "GYM-5521C9",
    expiresAt: "2026-12-05",
  },
  {
    id: "4",
    name: "Elena Rostova",
    email: "elena@ironpulse.com",
    phone: "+91 99887 76655",
    planName: "Pro Monthly",
    status: "FROZEN",
    qrToken: "GYM-7743D2",
    expiresAt: "2027-01-15",
  },
];

const STATUS_BADGE: Record<MemberStatus, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  FROZEN: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  PAST_DUE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  EXPIRED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function MembersPage() {
  const [members, setMembers] = useState<MemberItem[]>(INITIAL_MEMBERS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<MemberStatus | "ALL">("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [remindingId, setRemindingId] = useState<string | null>(null);
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPlan, setNewPlan] = useState("Pro Monthly");

  const filtered = filterMembers(members, { query, status: statusFilter });

  function handleToggleFreeze(id: string) {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: toggleFreezeStatus(m.status) } : m
      )
    );
  }

  async function handleSendReminder(member: MemberItem) {
    setRemindingId(member.id);
    try {
      const res = await fetch(`/api/members/${member.id}/remind`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "BOTH",
          name: member.name,
          email: member.email,
          phone: member.phone,
          planName: member.planName,
          expiresAt: member.expiresAt,
        }),
      });
      if (res.ok) {
        setRemindedIds((prev) => ({ ...prev, [member.id]: true }));
      }
    } finally {
      setRemindingId(null);
    }
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    const next: MemberItem = {
      id: String(Date.now()),
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim(),
      planName: newPlan,
      status: "ACTIVE",
      qrToken: generateQrToken("GYM"),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
    };
    setMembers((prev) => [next, ...prev]);
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setShowAddModal(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Members
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Manage active memberships, freezes, and QR access tokens.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-3.5 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
        >
          <UserPlus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="w-full rounded-md border border-zinc-800 bg-zinc-900/60 pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "ACTIVE", "FROZEN", "PAST_DUE", "EXPIRED"] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            )
          )}
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800/80 text-xs text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Member</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">QR Token</th>
              <th className="px-4 py-3 font-medium">Expires</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-zinc-500"
                >
                  No members match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-900/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-zinc-200">{m.name}</p>
                    <p className="text-xs text-zinc-500">{m.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-300">{m.planName}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[m.status]}`}
                    >
                      {m.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <QrCode className="h-3.5 w-3.5 text-zinc-500" />
                      {m.qrToken}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-400 tabular-nums">
                    {m.expiresAt}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => handleSendReminder(m)}
                        disabled={remindingId === m.id}
                        className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-900 disabled:opacity-50 transition-colors"
                      >
                        <Bell className="h-3 w-3 text-amber-400" />
                        {remindingId === m.id
                          ? "Sending..."
                          : remindedIds[m.id]
                            ? "Reminded"
                            : "Remind"}
                      </button>
                      {(m.status === "ACTIVE" || m.status === "FROZEN") && (
                        <button
                          onClick={() => handleToggleFreeze(m.id)}
                          className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-900 transition-colors"
                        >
                          {m.status === "ACTIVE" ? (
                            <>
                              <Snowflake className="h-3 w-3 text-sky-400" />
                              Freeze
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3 text-emerald-400" />
                              Unfreeze
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">
                Add New Member
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Rohan Mehta"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="rohan@example.com"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 98765 00000"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Membership Plan
                </label>
                <select
                  value={newPlan}
                  onChange={(e) => setNewPlan(e.target.value)}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Starter Monthly">Starter Monthly</option>
                  <option value="Pro Monthly">Pro Monthly</option>
                  <option value="Annual All-Access">Annual All-Access</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-md border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400"
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
