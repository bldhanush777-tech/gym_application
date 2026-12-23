"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  AlertCircle,
  Dumbbell,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function SignupPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to create account");
      }

      await refreshSession();
      router.push("/portal");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-carbon-950 relative overflow-hidden">
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-volt/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-carbon-850 border border-volt/40 flex items-center justify-center mb-3 shadow-volt-glow">
            <Dumbbell className="w-6 h-6 text-volt" />
          </div>
          <h1 className="text-xl font-bold font-heading tracking-wider text-white uppercase">
            Join Muscle<span className="text-volt">Repair</span>
          </h1>
          <p className="text-xs font-mono text-carbon-400 mt-1">
            Create your member portal account
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-carbon-850 border border-hairline-bright shadow-2xl">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="aarav@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                Phone Number (links gym profile)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="9820499112"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm font-mono text-white outline-none focus:border-volt"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                Password (min 8 characters) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-carbon-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-volt hover:bg-volt-hover disabled:opacity-60 text-carbon-950 font-bold text-xs uppercase tracking-wider shadow-volt-glow transition-all flex items-center justify-center gap-2"
            >
              <span>{loading ? "Creating Account..." : "Create Member Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-hairline text-center text-xs text-carbon-400">
            Already registered?{" "}
            <Link href="/login" className="text-volt font-semibold hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
