"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Dumbbell, MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { validateEmail, validateName, validatePassword } from "@/lib/validation";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password, { requireStrong: true });
    if (nameErr || emailErr || passwordErr) {
      setError(nameErr || emailErr || passwordErr);
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/onboarding",
      });
      if (authError) {
        setError(authError.message || "Could not create account");
      } else {
        setVerificationSent(true);
      }
    } catch {
      setError("Unable to sign up. Check your database connection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResent(false);
    await authClient.sendVerificationEmail({
      email,
      callbackURL: "/onboarding",
    });
    setResent(true);
  }

  return (
    <div className="min-h-svh bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-6">
          <Dumbbell className="h-6 w-6 text-emerald-400" />
          <span>GymFlow</span>
        </Link>

        {verificationSent ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <MailCheck className="h-6 w-6" />
              <h1 className="text-xl font-bold text-white">Check your email</h1>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              We sent a verification link to{" "}
              <span className="text-zinc-200 font-medium">{email}</span>. Click
              the link in your inbox to verify your account and continue to gym
              setup.
            </p>
            <button
              type="button"
              onClick={handleResend}
              className="w-full rounded-lg border border-zinc-700 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900 transition"
            >
              {resent ? "Verification email resent" : "Resend verification email"}
            </button>
            <p className="text-center text-xs text-zinc-500">
              Already verified?{" "}
              <Link href="/sign-in" className="text-emerald-400 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-1">
              Start your 14-day free trial
            </h1>
            <p className="text-sm text-zinc-400 mb-6">
              Create your owner account, then verify your email.
            </p>

            {error && (
              <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@ironpulse.com"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                />
                {password.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs">
                    {[
                      { ok: password.length >= 8, label: "At least 8 characters" },
                      { ok: /[A-Z]/.test(password) && /[a-z]/.test(password), label: "Upper & lowercase letters" },
                      { ok: /\d/.test(password), label: "At least one number" },
                    ].map((req) => (
                      <li
                        key={req.label}
                        className={`flex items-center gap-1.5 transition-colors ${
                          req.ok ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        <Check className={`h-3.5 w-3.5 ${req.ok ? "opacity-100" : "opacity-30"}`} />
                        <span>{req.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 transition"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-400">
              Already have an account?{" "}
              <Link href="/sign-in" className="text-emerald-400 hover:underline">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
