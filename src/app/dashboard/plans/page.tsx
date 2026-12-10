"use client";

import { useState } from "react";
import { Plus, Receipt, CreditCard, X } from "lucide-react";
import {
  createPlan,
  toMinorUnits,
  type PlanItem,
  type InvoiceItem,
  type PlanInterval,
} from "@/lib/billing";
import { formatMoney, resolveLocaleFromTimezone } from "@/lib/locale";

const INITIAL_PLANS: PlanItem[] = [
  { id: "p1", name: "Starter Monthly", priceCents: 149900, interval: "month", activeMembers: 42 },
  { id: "p2", name: "Pro Monthly", priceCents: 249900, interval: "month", activeMembers: 88 },
  { id: "p3", name: "Annual All-Access", priceCents: 2400000, interval: "year", activeMembers: 31 },
];

const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: "INV-1042",
    memberName: "Maya Lin",
    planName: "Pro Monthly",
    amountCents: 249900,
    method: "STRIPE",
    status: "PAID",
    paidAt: "10 Dec, 09:15 am",
  },
  {
    id: "INV-1041",
    memberName: "Jordan Vance",
    planName: "Annual All-Access",
    amountCents: 2400000,
    method: "POS_CARD",
    status: "PAID",
    paidAt: "09 Dec, 06:40 pm",
  },
];

export default function PlansPage() {
  const localeConfig = resolveLocaleFromTimezone("Asia/Kolkata");
  const [plans, setPlans] = useState<PlanItem[]>(INITIAL_PLANS);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("");
  const [planInterval, setPlanInterval] = useState<PlanInterval>("month");

  const [payMember, setPayMember] = useState("");
  const [payPlan, setPayPlan] = useState("Pro Monthly");
  const [payAmount, setPayAmount] = useState("2499");
  const [payMethod, setPayMethod] = useState<"CASH" | "POS_CARD">("CASH");

  function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    const next = createPlan({
      name: planName,
      priceMajor: Number(planPrice),
      interval: planInterval,
      currency: localeConfig.currency,
    });
    setPlans((prev) => [...prev, next]);
    setPlanName("");
    setPlanPrice("");
    setShowPlanModal(false);
  }

  function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    const next: InvoiceItem = {
      id: `INV-${1043 + invoices.length}`,
      memberName: payMember.trim(),
      planName: payPlan,
      amountCents: toMinorUnits(Number(payAmount), localeConfig.currency),
      method: payMethod,
      status: "PAID",
      paidAt: "Just now",
    };
    setInvoices((prev) => [next, ...prev]);
    setPayMember("");
    setShowPaymentModal(false);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Plans & Billing
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Manage recurring plans in {localeConfig.currency} and record front-desk Cash/POS payments.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowPaymentModal(true)}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/60 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
          >
            <Receipt className="h-4 w-4 text-emerald-400" />
            Record Cash / POS
          </button>
          <button
            onClick={() => setShowPlanModal(true)}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-3.5 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Plan
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-zinc-200">{p.name}</h3>
              <span className="text-xs text-zinc-500 uppercase">
                {p.interval.replace("_", " ")}
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
              {formatMoney(p.priceCents, localeConfig)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {p.activeMembers} active members
            </p>
          </div>
        ))}
      </div>

      {/* Recent Invoices */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/80">
          <h3 className="text-sm font-medium text-white flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            Recent Invoices
          </h3>
          <span className="text-xs text-zinc-500">Stripe Connect + Front Desk</span>
        </div>
        <div className="divide-y divide-zinc-900">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between px-5 py-3.5 text-sm"
            >
              <div>
                <p className="font-medium text-zinc-200">
                  {inv.memberName}{" "}
                  <span className="text-xs font-mono text-zinc-500 ml-1">
                    {inv.id}
                  </span>
                </p>
                <p className="text-xs text-zinc-500">
                  {inv.planName} · {inv.paidAt}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="rounded border border-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                  {inv.method.replace("_", " ")}
                </span>
                <span className="font-medium text-white tabular-nums">
                  {formatMoney(inv.amountCents, localeConfig)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Create Plan</h3>
              <button onClick={() => setShowPlanModal(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Plan Name</label>
                <input
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="PT 10-Pack"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Price ({localeConfig.currency})
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={planPrice}
                  onChange={(e) => setPlanPrice(e.target.value)}
                  placeholder="1500"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Billing Interval</label>
                <select
                  value={planInterval}
                  onChange={(e) => setPlanInterval(e.target.value as PlanInterval)}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                  <option value="one_time">One-Time</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="rounded-md border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400"
                >
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Cash/POS Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Record Front-Desk Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Member Name</label>
                <input
                  type="text"
                  required
                  value={payMember}
                  onChange={(e) => setPayMember(e.target.value)}
                  placeholder="Samir Patel"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Plan</label>
                <input
                  type="text"
                  required
                  value={payPlan}
                  onChange={(e) => setPayPlan(e.target.value)}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Amount ({localeConfig.currency})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Method</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as "CASH" | "POS_CARD")}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="POS_CARD">POS Card</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-md border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
