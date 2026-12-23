"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Plus, UserCheck, UserX, AlertCircle, X } from "lucide-react";
import { UserRole } from "@/types";
import {
  ToggleSquash,
  MagneticButton,
  SkeletonHandoff,
} from "@/components/ui/MotionPrimitives";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string;
}

export default function UsersAccessPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("RECEPTIONIST");
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Unable to load users");
      }
      setUsers(await res.json());
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create account");

      setIsModalOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      await fetchUsers();
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (u: UserAccount) => {
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
      });
      if (res.ok) await fetchUsers();
    } catch (e: any) {
      setErrorMsg(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Access &amp; Role Management
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              ADMIN RBAC
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Provision Front Desk / Admin accounts and audit active member logins in MongoDB.
          </p>
        </div>

        <MagneticButton
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Provision Staff Account</span>
        </MagneticButton>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <SkeletonHandoff
        isLoading={loading}
        handoffKey="users-table"
        skeleton={
          <div className="rounded-2xl bg-carbon-850 border border-hairline p-4 space-y-3 animate-pulse">
            {[1, 2, 3].map((r) => (
              <div key={r} className="h-12 rounded-xl bg-carbon-900" />
            ))}
          </div>
        }
      >
      <div className="rounded-2xl bg-carbon-850 border border-hairline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-carbon-900/70 text-carbon-400 font-mono uppercase text-[10px]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-carbon-800/40">
                  <td className="py-3.5 px-4 font-semibold text-white">{u.name}</td>
                  <td className="py-3.5 px-4 font-mono text-carbon-300">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        u.role === "ADMIN"
                          ? "bg-volt/15 text-volt border border-volt/30"
                          : u.role === "RECEPTIONIST"
                          ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    {u.isActive ? (
                      <span className="text-status-active flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" /> Active
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-1">
                        <UserX className="w-3.5 h-3.5" /> Suspended
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex justify-end">
                      <ToggleSquash
                        checked={u.isActive}
                        onChange={() => handleToggleStatus(u)}
                        size="sm"
                        accent="emerald"
                        label={u.isActive ? "Enabled" : "Disabled"}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </SkeletonHandoff>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-carbon-850 border border-hairline-bright rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-hairline flex items-center justify-between bg-carbon-900/60">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-volt" />
                <h3 className="text-sm font-bold text-white font-heading">
                  Provision Staff / User Account
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                  >
                    <option value="RECEPTIONIST">RECEPTIONIST</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm font-mono text-white outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                  Initial Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-carbon-800 text-xs text-carbon-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs uppercase"
                >
                  {saving ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
