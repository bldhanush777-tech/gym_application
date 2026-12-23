"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Database,
  Menu,
  LogOut,
} from "lucide-react";
import { UserRole } from "@/types";
import { DatabaseStatusModal } from "../DatabaseStatusModal";
import { MagneticButton, HoldToConfirmButton } from "../ui/MotionPrimitives";

interface TopbarProps {
  role: UserRole;
  onOpenCommandPalette: () => void;
  onOpenNewMemberModal: () => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
  expiringCount: number;
}

export const Topbar: React.FC<TopbarProps> = ({
  role,
  onOpenCommandPalette,
  onOpenNewMemberModal,
  onOpenMobileMenu,
  onLogout,
  expiringCount,
}) => {
  const [timeStr, setTimeStr] = useState<string>("");
  const [isResetting, setIsResetting] = useState(false);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);

  const isStaff = role === "ADMIN" || role === "RECEPTIONIST";
  const isAdmin = role === "ADMIN";

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Forbidden or reset error");
        return;
      }
      window.location.reload();
    } catch {
      alert("Failed to reset database");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <>
      <header className="h-16 fixed top-0 left-0 md:left-64 right-0 z-30 bg-carbon-950/85 backdrop-blur-md border-b border-hairline px-4 sm:px-6 flex items-center justify-between gap-2 select-none">
        {/* Left: Mobile Menu + Search Trigger */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="md:hidden p-2 rounded-lg bg-carbon-850 border border-hairline text-carbon-300 hover:text-white"
          >
            <Menu className="w-4 h-4" />
          </button>

          {isStaff ? (
            <button
              onClick={onOpenCommandPalette}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-carbon-850 hover:bg-carbon-800 border border-hairline text-carbon-400 hover:text-white transition-all text-xs min-w-0"
            >
              <Search className="w-3.5 h-3.5 text-carbon-400 shrink-0" />
              <span className="font-sans hidden sm:inline truncate">
                Search members, staff, tickets...
              </span>
              <span className="font-sans sm:hidden">Search...</span>
              <kbd className="hidden sm:inline-block ml-2 px-1.5 py-0.5 rounded bg-carbon-900 border border-hairline text-[10px] font-mono text-carbon-300">
                ⌘K
              </kbd>
            </button>
          ) : (
            <span className="text-xs font-mono uppercase tracking-wider text-volt font-bold">
              Member Self-Service Portal
            </span>
          )}

          {isStaff && expiringCount > 0 && (
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-status-expiring/10 border border-status-expiring/30 text-status-expiring text-xs font-mono font-medium animate-pulse">
              <span className="w-2 h-2 rounded-full bg-status-expiring" />
              <span>{expiringCount} Subscriptions Expire in ≤ 7 Days</span>
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isAdmin && (
            <button
              onClick={() => setIsDbModalOpen(true)}
              title="Click to inspect MongoDB connection & collection counts"
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-status-active/10 hover:bg-status-active/20 border border-status-active/30 text-status-active text-xs font-mono font-medium transition-all"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-active opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-status-active"></span>
              </span>
              <Database className="w-3.5 h-3.5" />
              <span>MongoDB: Connected</span>
            </button>
          )}

          {/* Live IST Clock */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-md bg-carbon-900 border border-hairline text-xs font-mono text-carbon-300">
            <span className="w-1.5 h-1.5 rounded-full bg-volt" />
            <span className="text-white font-medium">{timeStr || "09:00:00 AM"}</span>
            <span className="text-[10px] text-carbon-500">IST</span>
          </div>

          {isAdmin && (
            <HoldToConfirmButton
              onConfirm={handleResetData}
              disabled={isResetting}
              label="Hold Reset DB"
              holdingLabel="Resetting..."
              doneLabel="Reset!"
              variant="amber"
              icon={<RefreshCw className={`w-3 h-3 ${isResetting ? "animate-spin text-volt" : ""}`} />}
              title="Press and hold to reset baseline packages & staff in MongoDB"
              className="hidden sm:inline-flex !px-2.5 !py-1.5 !rounded-lg !text-[11px]"
            />
          )}

          {isStaff ? (
            <MagneticButton
              onClick={onOpenNewMemberModal}
              className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-volt hover:bg-volt-hover text-carbon-950 font-semibold text-xs tracking-wide shadow-volt-glow transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">New Member</span>
              <span className="sm:hidden">Enroll</span>
            </MagneticButton>
          ) : (
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-carbon-850 hover:bg-carbon-800 border border-hairline text-xs text-rose-400 font-mono"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </header>

      {isAdmin && (
        <DatabaseStatusModal
          isOpen={isDbModalOpen}
          onClose={() => setIsDbModalOpen(false)}
        />
      )}
    </>
  );
};
