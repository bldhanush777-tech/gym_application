"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  Users,
  Dumbbell,
  Hammer,
  ClipboardCheck,
  Wrench,
  ClockAlert,
  Plus,
  RefreshCw,
  X,
  ExternalLink,
} from "lucide-react";
import { ClientMember } from "@/types";

interface CommandPaletteProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenNewMemberModal: () => void;
  clients: ClientMember[];
  onSelectClient: (client: ClientMember) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onOpen,
  onClose,
  onOpenNewMemberModal,
  clients,
  onSelectClient,
}) => {
  const [query, setQuery] = useState("");
  const router = useRouter();

  // Listen to keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else onOpen();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onOpen, onClose]);

  if (!isOpen) return null;

  const filteredClients = query.trim()
    ? clients
        .filter(
          (c) =>
            c.name.toLowerCase().includes(query.toLowerCase()) ||
            c.memberId.toLowerCase().includes(query.toLowerCase()) ||
            c.phone.includes(query)
        )
        .slice(0, 5)
    : [];

  const navActions = [
    { label: "Go to Command Center Dashboard", href: "/", icon: Users },
    { label: "Go to Clients & Packages Directory", href: "/clients", icon: Users },
    { label: "Go to Trainers Roster", href: "/trainers", icon: Dumbbell },
    { label: "Go to Labour & Facility Staff", href: "/labour", icon: Hammer },
    { label: "Go to Daily Roll-Call Attendance", href: "/attendance", icon: ClipboardCheck },
    { label: "Go to Equipment Maintenance Tickets", href: "/maintenance", icon: Wrench },
    { label: "Go to 7-Day Expiry Engine Console", href: "/cron", icon: ClockAlert },
  ].filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  const handleNavigate = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="px-4 py-3.5 border-b border-hairline flex items-center gap-3">
          <Search className="w-4 h-4 text-volt" />
          <input
            type="text"
            placeholder="Type a command or search members, tickets, staff..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-carbon-400 outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-carbon-400 hover:text-white hover:bg-carbon-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-hairline">
          {/* Quick Actions */}
          <div className="py-1">
            <p className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-carbon-500 font-semibold">
              Quick Actions
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenNewMemberModal();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-white hover:bg-carbon-800 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Plus className="w-3.5 h-3.5 text-volt" />
                <span>Enroll New Gym Member</span>
              </div>
              <span className="text-[10px] font-mono text-carbon-400">Action</span>
            </button>
            <button
              onClick={() => {
                onClose();
                router.push("/cron");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-white hover:bg-carbon-800 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ClockAlert className="w-3.5 h-3.5 text-status-expiring" />
                <span>Run 7-Day Expiry Reminder Engine Scan</span>
              </div>
              <span className="text-[10px] font-mono text-carbon-400">Cron</span>
            </button>
          </div>

          {/* Members match */}
          {filteredClients.length > 0 && (
            <div className="py-1">
              <p className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-carbon-500 font-semibold">
                Members Found ({filteredClients.length})
              </p>
              {filteredClients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => {
                    onClose();
                    onSelectClient(client);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-white hover:bg-carbon-800 text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-3.5 h-3.5 text-volt" />
                    <div>
                      <span className="font-medium">{client.name}</span>
                      <span className="ml-2 text-[10px] font-mono text-carbon-400">
                        {client.memberId}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                        client.status === "ACTIVE"
                          ? "bg-status-active/20 text-status-active"
                          : client.status === "EXPIRING_SOON"
                          ? "bg-status-expiring/20 text-status-expiring"
                          : client.status === "FROZEN"
                          ? "bg-status-frozen/20 text-status-frozen"
                          : "bg-status-expired/20 text-status-expired"
                      }`}
                    >
                      {client.status}
                    </span>
                    <span className="text-[11px] font-mono text-carbon-400">{client.packageName}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Navigation Items */}
          {navActions.length > 0 && (
            <div className="py-1">
              <p className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-carbon-500 font-semibold">
                Modules Navigation
              </p>
              {navActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleNavigate(action.href)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-white hover:bg-carbon-800 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 text-carbon-400" />
                      <span>{action.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-carbon-500">Jump</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 border-t border-hairline bg-carbon-900/60 flex items-center justify-between text-[11px] text-carbon-400 font-mono">
          <span>Navigate with ↑ ↓ • Press ESC to close</span>
          <span className="text-volt">Muscle Repair OS</span>
        </div>
      </div>
    </div>
  );
};
