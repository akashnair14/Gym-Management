"use client";

import { useState } from "react";
import { Calendar, Plus, Users, X } from "lucide-react";
import {
  bookClassSpot,
  cancelClassSpot,
  type GymClass,
} from "@/lib/classes";

const INITIAL_CLASSES: GymClass[] = [
  {
    id: "c1",
    title: "Morning HIIT",
    trainer: "Coach Vikram",
    timeLabel: "07:00 AM IST",
    capacity: 15,
    bookedCount: 12,
    waitlistCount: 0,
  },
  {
    id: "c2",
    title: "Strength & Conditioning",
    trainer: "Coach Ananya",
    timeLabel: "06:00 PM IST",
    capacity: 12,
    bookedCount: 12,
    waitlistCount: 2,
  },
  {
    id: "c3",
    title: "Mobility & Recovery",
    trainer: "Coach Kabir",
    timeLabel: "07:30 PM IST",
    capacity: 20,
    bookedCount: 8,
    waitlistCount: 0,
  },
];

export default function ClassesPage() {
  const [classes, setClasses] = useState<GymClass[]>(INITIAL_CLASSES);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [trainer, setTrainer] = useState("");
  const [timeLabel, setTimeLabel] = useState("08:00 AM IST");
  const [capacity, setCapacity] = useState("15");

  function handleBook(id: string) {
    setClasses((prev) =>
      prev.map((c) => (c.id === id ? bookClassSpot(c).updated : c))
    );
  }

  function handleCancel(id: string) {
    setClasses((prev) =>
      prev.map((c) => (c.id === id ? cancelClassSpot(c) : c))
    );
  }

  function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    const next: GymClass = {
      id: `c-${Date.now()}`,
      title: title.trim(),
      trainer: trainer.trim(),
      timeLabel: timeLabel.trim(),
      capacity: Math.max(1, Number(capacity)),
      bookedCount: 0,
      waitlistCount: 0,
    };
    setClasses((prev) => [...prev, next]);
    setTitle("");
    setTrainer("");
    setShowModal(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Classes & Trainers
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Schedule group sessions, manage capacities, and auto-promote waitlists.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-3.5 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Class
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {classes.map((c) => {
          const isFull = c.bookedCount >= c.capacity;
          return (
            <div
              key={c.id}
              className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    {c.timeLabel}
                  </span>
                  {isFull ? (
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-400 font-medium">
                      Full
                    </span>
                  ) : (
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-400 font-medium">
                      Open
                    </span>
                  )}
                </div>
                <h3 className="text-base font-semibold text-white">{c.title}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{c.trainer}</p>

                <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="h-3.5 w-3.5" />
                    {c.bookedCount} / {c.capacity} booked
                  </span>
                  {c.waitlistCount > 0 && (
                    <span className="text-amber-400 tabular-nums">
                      {c.waitlistCount} waitlisted
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => handleBook(c.id)}
                  className="flex-1 rounded-md bg-emerald-500 py-1.5 text-xs font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
                >
                  {isFull ? "Join Waitlist" : "Book Spot"}
                </button>
                <button
                  onClick={() => handleCancel(c.id)}
                  disabled={c.bookedCount === 0}
                  className="rounded-md border border-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-900 disabled:opacity-40 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">Create Class</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Class Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Evening Yoga"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Trainer</label>
                <input
                  type="text"
                  required
                  value={trainer}
                  onChange={(e) => setTrainer(e.target.value)}
                  placeholder="Coach Meera"
                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Time</label>
                  <input
                    type="text"
                    required
                    value={timeLabel}
                    onChange={(e) => setTimeLabel(e.target.value)}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Capacity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-md border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400"
                >
                  Save Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
