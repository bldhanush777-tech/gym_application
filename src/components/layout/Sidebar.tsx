"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  Hammer,
  ClipboardCheck,
  Wrench,
  ClockAlert,
  ShieldCheck,
  LogOut,
  X,
  UserCheck,
} from "lucide-react";
import { UserRole, UserSession } from "@/types";

interface SidebarProps {
  user: UserSession | null;
  role: UserRole;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  role,
  onLogout,
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();

  const staffNavItems = [
    {
      label: "Command Center",
      href: "/",
      icon: LayoutDashboard,
      badge: "LIVE",
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Clients & Packages",
      href: "/clients",
      icon: Users,
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Trainers Roster",
      href: "/trainers",
      icon: Dumbbell,
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Labour & Facility Staff",
      href: "/labour",
      icon: Hammer,
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Daily Roll-Call",
      href: "/attendance",
      icon: ClipboardCheck,
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Maintenance Tickets",
      href: "/maintenance",
      icon: Wrench,
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "7-Day Expiry Engine",
      href: "/cron",
      icon: ClockAlert,
      badge: "CRON",
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Access & Users",
      href: "/users",
      icon: ShieldCheck,
      badge: "RBAC",
      roles: ["ADMIN"],
    },
  ];

  const customerNavItems = [
    {
      label: "My Membership Portal",
      href: "/portal",
      icon: UserCheck,
      badge: "MEMBER",
      roles: ["CUSTOMER"],
    },
  ];

  const navItems =
    role === "CUSTOMER"
      ? customerNavItems
      : staffNavItems.filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`w-64 h-screen fixed left-0 top-0 z-50 bg-carbon-850 border-r border-hairline flex flex-col justify-between select-none transition-transform duration-200 ease-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="overflow-y-auto">
          <div className="h-16 px-5 flex items-center justify-between border-b border-hairline">
            <Link
              href={role === "CUSTOMER" ? "/portal" : "/"}
              onClick={onClose}
              className="flex items-center gap-3 group"
            >
              <div className="w-9 h-9 rounded-lg bg-carbon-800 border border-volt/30 flex items-center justify-center relative overflow-hidden group-hover:border-volt transition-colors">
                <span className="text-volt font-heading font-black text-lg tracking-tighter">MR</span>
                <div className="absolute inset-0 bg-volt/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-heading font-bold text-base tracking-wider text-white uppercase">
                    Muscle<span className="text-volt">Repair</span>
                  </span>
                </div>
                <p className="text-[10px] text-carbon-400 font-mono uppercase tracking-widest -mt-0.5">
                  Precision Ops OS
                </p>
              </div>
            </Link>

            <button
              onClick={onClose}
              aria-label="Close navigation"
              className="md:hidden p-1.5 rounded-lg text-carbon-400 hover:text-white hover:bg-carbon-800"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="hidden md:flex relative h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-active opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-status-active"></span>
            </span>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 mt-2">
            <p className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-carbon-500 font-semibold">
              {role === "CUSTOMER" ? "Member Self-Service" : "Operations Pillar"}
            </p>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                    isActive
                      ? "text-volt font-semibold"
                      : "text-carbon-300 hover:text-white hover:bg-carbon-800/60"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 bg-carbon-800 border border-hairline-bright rounded-lg shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? "text-volt" : "text-carbon-400 group-hover:text-white"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`relative z-10 text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                        item.badge === "LIVE" || item.badge === "MEMBER"
                          ? "bg-volt/10 text-volt border border-volt/30"
                          : item.badge === "RBAC"
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                          : "bg-status-expiring/15 text-status-expiring border border-status-expiring/30"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Authenticated User Footer */}
        <div className="p-4 border-t border-hairline bg-carbon-900/50">
          <div className="p-3 rounded-xl bg-carbon-800/80 border border-hairline">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-carbon-400">
                Verified Session
              </span>
              <button
                onClick={onLogout}
                title="Sign out of Muscle Repair"
                className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-mono"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                  role === "ADMIN"
                    ? "bg-volt/20 text-volt border border-volt/40"
                    : role === "RECEPTIONIST"
                    ? "bg-carbon-700 text-cyan-400 border border-cyan-500/30"
                    : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                }`}
              >
                {user?.avatar || (role === "ADMIN" ? "👑" : role === "RECEPTIONIST" ? "📋" : "🏋️")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.name || "Authenticated User"}
                </p>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      role === "ADMIN"
                        ? "bg-volt"
                        : role === "RECEPTIONIST"
                        ? "bg-cyan-400"
                        : "bg-emerald-400"
                    }`}
                  />
                  <span className="text-[10px] text-carbon-400 uppercase font-mono tracking-wider">
                    {role}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between px-1 text-[10px] text-carbon-500 font-mono">
            <span>TIMEZONE</span>
            <span className="text-carbon-300">Asia/Kolkata</span>
          </div>
        </div>
      </aside>
    </>
  );
};
