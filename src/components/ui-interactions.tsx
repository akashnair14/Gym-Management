"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Loader2, Plus, QrCode, Users, Calendar } from "lucide-react";

/**
 * 1 & 7. Button that turns into a spinner, then a check,
 * and shows a reason when disabled.
 */
export function ActionButton({
  onClick,
  children,
  disabled = false,
  disabledReason,
  className = "",
}: {
  onClick: () => Promise<void> | void;
  children: React.ReactNode;
  disabled?: boolean;
  disabledReason?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const handleClick = async () => {
    if (disabled || status !== "idle") return;
    setStatus("loading");
    try {
      await onClick();
      setStatus("done");
      setTimeout(() => setStatus("idle"), 1400);
    } catch {
      setStatus("idle");
    }
  };

  return (
    <div className="relative inline-flex flex-col items-start group">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || status === "loading"}
        className={`inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-all ${
          disabled
            ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
            : status === "done"
            ? "bg-emerald-500 text-zinc-950"
            : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 active:scale-95"
        } ${className}`}
      >
        {status === "loading" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {status === "done" && <Check className="h-3.5 w-3.5" />}
        <span>{status === "done" ? "Saved" : children}</span>
      </button>
      {disabled && disabledReason && (
        <span className="mt-1 text-[11px] text-zinc-500">{disabledReason}</span>
      )}
    </div>
  );
}

/**
 * 6. Button that says "Copied" for a second then goes back.
 */
export function CopyButton({
  text,
  label = "Copy",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 active:scale-95 transition-all ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-400">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-zinc-400" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

/**
 * 2. Hold to confirm button that fills while you hold.
 */
export function HoldConfirmButton({
  onConfirm,
  children = "Hold to confirm",
  durationMs = 900,
  className = "",
}: {
  onConfirm: () => void;
  children?: React.ReactNode;
  durationMs?: number;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startHold = () => {
    if (confirmed) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      setConfirmed(true);
      onConfirm();
      setTimeout(() => setConfirmed(false), 1500);
    }, durationMs);
  };

  const cancelHold = () => {
    setHolding(false);
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  return (
    <button
      type="button"
      onMouseDown={startHold}
      onMouseUp={cancelHold}
      onMouseLeave={cancelHold}
      onTouchStart={startHold}
      onTouchEnd={cancelHold}
      className={`relative overflow-hidden rounded-md border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-xs font-medium text-red-200 select-none ${className}`}
    >
      <span
        className="absolute inset-y-0 left-0 bg-red-500/40 transition-all ease-linear"
        style={{
          width: holding ? "100%" : "0%",
          transitionDuration: holding ? `${durationMs}ms` : "150ms",
        }}
      />
      <span className="relative z-10">
        {confirmed ? "Confirmed" : holding ? "Keep holding..." : children}
      </span>
    </button>
  );
}

/**
 * 9. Switch that slides with a little bounce.
 */
export function BounceSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5"
    >
      <span
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
          checked ? "bg-emerald-500" : "bg-zinc-800"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
      {label && <span className="text-xs text-zinc-300">{label}</span>}
    </button>
  );
}

/**
 * 8. Plus button that opens three quick actions.
 */
export function QuickActionFab() {
  const [open, setOpen] = useState(false);

  const actions = [
    { href: "/dashboard/members", label: "Add Member", icon: Users },
    { href: "/kiosk", label: "Open Kiosk", icon: QrCode },
    { href: "/dashboard/classes", label: "Classes", icon: Calendar },
  ];

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {open && (
        <div className="flex flex-col items-end gap-2">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/95 px-3.5 py-2 text-xs font-medium text-zinc-100 shadow-lg backdrop-blur-md hover:bg-zinc-800 transition-all"
            >
              <span>{action.label}</span>
              <action.icon className="h-3.5 w-3.5 text-emerald-400" />
            </Link>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Quick actions"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-zinc-950 shadow-xl hover:bg-emerald-400 active:scale-95 transition-transform"
      >
        <Plus
          className={`h-5 w-5 transition-transform duration-200 ${
            open ? "rotate-45" : "rotate-0"
          }`}
        />
      </button>
    </div>
  );
}


/**
 * 2. Continuous step progress indicator connecting completed steps.
 */
export function StepProgress({
  steps,
  currentStep,
}: {
  steps: string[];
  currentStep: number;
}) {
  return (
    <nav aria-label="Progress" className="flex items-center w-full">
      {steps.map((label, idx) => {
        const completed = idx < currentStep;
        const active = idx === currentStep;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-300 ${
                  completed
                    ? "bg-emerald-500 text-zinc-950"
                    : active
                    ? "border-2 border-emerald-400 text-emerald-400 bg-zinc-900"
                    : "border border-zinc-700 text-zinc-500 bg-zinc-900"
                }`}
              >
                {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span
                className={`text-xs font-medium hidden sm:inline transition-colors duration-300 ${
                  completed || active ? "text-zinc-100" : "text-zinc-500"
                }`}
              >
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="mx-2 h-0.5 flex-1 bg-zinc-800 overflow-hidden rounded-full">
                <div
                  className="h-full bg-emerald-500 transition-transform duration-300 ease-out origin-left"
                  style={{ transform: `scaleX(${completed ? 1 : 0})` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/**
 * 3. Skeleton wrapper that cross-fades placeholders into real content.
 */
export function SkeletonFade({
  loading,
  skeleton,
  children,
  className = "",
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative fade-group ${className}`}>
      <div
        aria-hidden={!loading}
        className={`transition-opacity duration-300 ${
          loading ? "opacity-100" : "opacity-0 pointer-events-none absolute inset-0"
        }`}
      >
        {skeleton}
      </div>
      <div
        className={`transition-opacity duration-300 ${
          loading ? "opacity-0" : "opacity-100"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 7. Hold-to-confirm destructive button: fills up while held, cancels on early release.
 */
export function HoldToConfirmButton({
  onConfirm,
  children,
  holdMs = 900,
  className = "",
}: {
  onConfirm: () => void | Promise<void>;
  children: React.ReactNode;
  holdMs?: number;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const cancelHold = () => {
    setHolding(false);
    setProgress(0);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startHold = () => {
    setHolding(true);
    startRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        cancelHold();
        void onConfirm();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") startHold();
      }}
      onKeyUp={cancelHold}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-200 select-none transition-colors hover:bg-red-500/20 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-red-500/40 origin-left transition-none"
        style={{ transform: `scaleX(${holding ? progress : 0})` }}
      />
      <span className="relative z-10">{children}</span>
    </button>
  );
}

/**
 * 9. Tiny particle celebration burst for completed tasks.
 */
export function ParticleBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {angles.map((deg) => (
        <span
          key={deg}
          className="absolute h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"
          style={{
            transform: `rotate(${deg}deg) translateY(-16px)`,
            animationDuration: "550ms",
            animationIterationCount: 1,
          }}
        />
      ))}
    </span>
  );
}

/**
 * 11. Natural empty state that matches the surrounding card design.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-6 py-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800/80 text-zinc-400">
        {icon}
      </div>
      <div className="space-y-1 max-w-sm">
        <p className="text-sm font-medium text-zinc-100">{title}</p>
        <p className="text-xs text-zinc-400">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

/**
 * 12. Dismissible first-time user tooltip persisted in localStorage.
 */
export function FirstTimeTooltip({
  storageKey,
  message,
  className = "",
}: {
  storageKey: string;
  message: string;
  className?: string;
}) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return !localStorage.getItem(storageKey);
  });

  if (!visible) return null;

  return (
    <div
      role="status"
      className={`animate-fade-up rounded-xl border border-zinc-700/80 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-100 shadow-tinted flex items-center gap-3 ${className}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(storageKey, "1");
          setVisible(false);
        }}
        className="rounded-md bg-emerald-500/20 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/30 transition-colors shrink-0"
      >
        Got it
      </button>
    </div>
  );
}
