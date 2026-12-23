"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { TabPillGlide, MagneticButton } from "@/components/ui/MotionPrimitives";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useApp();

  const [mode, setMode] = useState<"LOGIN" | "FORGOT">("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials");
      }

      await refreshSession();
      const redirectTo = searchParams.get("redirect");
      if (data.user?.role === "CUSTOMER") {
        router.push("/portal");
      } else {
        router.push(redirectTo && !redirectTo.startsWith("/login") ? redirectTo : "/");
      }
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setDevResetUrl(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to request reset");
      }
      setSuccessMsg(data.message);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-carbon-950 relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-volt/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Badge */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-carbon-850 border border-volt/40 flex items-center justify-center mb-4 shadow-volt-glow">
            <span className="text-volt font-heading font-black text-2xl tracking-tighter">MR</span>
          </div>
          <h1 className="text-2xl font-bold font-heading tracking-wider text-white uppercase">
            Muscle<span className="text-volt">Repair</span>
          </h1>
          <p className="text-xs font-mono text-carbon-400 uppercase tracking-widest mt-1">
            Precision Ops &amp; Member Portal
          </p>
        </div>

        {/* Auth Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-carbon-850 border border-hairline-bright shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold font-heading text-white">
                {mode === "LOGIN" ? "Sign In to Workspace" : "Recover Password"}
              </h2>
              <p className="text-xs text-carbon-400 mt-0.5">
                {mode === "LOGIN"
                  ? "Authenticated RBAC for Admin, Front Desk & Members"
                  : "Enter your account email to receive a 15-min reset link"}
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-volt shrink-0" />
          </div>

          <TabPillGlide
            layoutId="auth-mode-tabs"
            variant="volt"
            activeValue={mode}
            onChange={(val) => {
              setMode(val as "LOGIN" | "FORGOT");
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            tabs={[
              { value: "LOGIN", label: "Sign In" },
              { value: "FORGOT", label: "Reset Password" },
            ]}
            className="w-full justify-center mb-5"
          />

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-status-active/10 border border-status-active/30 text-status-active text-xs space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
              {devResetUrl && (
                <Link
                  href={devResetUrl}
                  className="inline-flex items-center gap-1 text-volt underline font-mono font-bold"
                >
                  Open Password Reset Link <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          )}

          {mode === "LOGIN" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@musclerepair.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white placeholder-carbon-500 outline-none focus:border-volt transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-mono text-carbon-400 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("FORGOT");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-[11px] font-mono text-volt hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white placeholder-carbon-500 outline-none focus:border-volt transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-carbon-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <MagneticButton
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-volt hover:bg-volt-hover disabled:opacity-60 text-carbon-950 font-bold text-xs uppercase tracking-wider shadow-volt-glow transition-colors"
              >
                <span>{loading ? "Authenticating..." : "Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </form>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
                  Registered Email
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="member@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white placeholder-carbon-500 outline-none focus:border-volt"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-volt hover:bg-volt-hover disabled:opacity-60 text-carbon-950 font-bold text-xs uppercase tracking-wider shadow-volt-glow transition-all"
              >
                {loading ? "Issuing Reset Token..." : "Send Reset Link"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full py-2 text-xs font-mono text-carbon-400 hover:text-white"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-hairline text-center text-xs text-carbon-400">
            New gym member?{" "}
            <Link href="/signup" className="text-volt font-semibold hover:underline">
              Create Member Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-carbon-950 flex items-center justify-center text-xs font-mono text-carbon-400">
          Loading authentication...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
