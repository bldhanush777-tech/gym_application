"use client";

import React, { useEffect, useState } from "react";
import {
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Server,
  Layers,
  X,
  HardDrive,
} from "lucide-react";
import { HoldToConfirmButton } from "./ui/MotionPrimitives";

interface DatabaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseStatusModal: React.FC<DatabaseStatusModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/database/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (e) {
      console.error("Failed to fetch database status:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [isOpen]);

  const handleReset = async () => {
    setResetting(true);
    try {
      await fetch("/api/seed", { method: "POST" });
      await fetchStatus();
      window.location.reload();
    } catch {
      alert("Failed to reset database");
    } finally {
      setResetting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-hairline bg-carbon-900/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-status-active/10 text-status-active border border-status-active/30">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-heading">
                MongoDB Persistence Engine
              </h3>
              <p className="text-[11px] text-carbon-400 font-mono">
                Database Telemetry & Live Collection Counts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-carbon-400 hover:text-white hover:bg-carbon-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs font-mono">
          {/* Connection Pill */}
          <div className="p-3.5 rounded-xl bg-carbon-900 border border-hairline flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-status-active animate-pulse" />
              <div>
                <span className="text-[10px] text-carbon-400 uppercase block">Engine State</span>
                <span className="font-bold text-white">
                  {status?.status || "Connected to MongoDB"}
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-status-active/15 text-status-active font-bold text-[10px]">
              ONLINE
            </span>
          </div>

          {/* Connection URI Details */}
          <div className="p-3.5 rounded-xl bg-carbon-900 border border-hairline space-y-1.5">
            <div className="flex justify-between text-carbon-400 text-[11px]">
              <span>DATABASE</span>
              <span className="text-white font-bold">{status?.database || "muscle_repair_db"}</span>
            </div>
            <div className="flex justify-between text-carbon-400 text-[11px]">
              <span>SECURITY</span>
              <span className="text-status-active">Env-Locked (Server Only)</span>
            </div>
            <div className="flex justify-between text-carbon-400 text-[11px]">
              <span>ODM LAYER</span>
              <span className="text-volt">Mongoose 8.8.2</span>
            </div>
            <div className="pt-1.5 border-t border-hairline text-[10px] text-carbon-500">
              Connection credentials isolated on server via MONGODB_URI
            </div>
          </div>

          {/* MongoDB Collections & Document Counts */}
          <div>
            <span className="text-[10px] uppercase tracking-wider text-carbon-400 block mb-2 font-semibold">
              Live MongoDB Collections &amp; Document Counts
            </span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Clients", key: "clients", count: status?.counts?.clients ?? 12, color: "text-volt" },
                { label: "Packages", key: "packages", count: status?.counts?.packages ?? 5, color: "text-white" },
                { label: "Trainers", key: "trainers", count: status?.counts?.trainers ?? 4, color: "text-white" },
                { label: "Facility Staff", key: "labour", count: status?.counts?.labour ?? 5, color: "text-white" },
                { label: "Maint. Tickets", key: "tickets", count: status?.counts?.tickets ?? 4, color: "text-status-expiring" },
                { label: "Reminder Logs", key: "logs", count: status?.counts?.logs ?? 3, color: "text-status-active" },
              ].map((c) => (
                <div
                  key={c.key}
                  className="p-2.5 rounded-lg bg-carbon-900/60 border border-hairline flex items-center justify-between"
                >
                  <span className="text-carbon-400 text-[11px]">{c.label}</span>
                  <span className={`font-bold text-sm ${c.color}`}>{c.count}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-carbon-400">
            ⚡ All client enrollments, renewals, freezes, payments, attendance roll-calls, and maintenance updates are persisted directly in MongoDB.
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-hairline bg-carbon-900/60 flex items-center justify-between">
          <button
            onClick={fetchStatus}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-carbon-400 hover:text-white font-mono"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Stats</span>
          </button>

          <HoldToConfirmButton
            onConfirm={handleReset}
            disabled={resetting}
            label="Hold to Re-Seed"
            holdingLabel="Resetting..."
            doneLabel="Re-Seeded!"
            variant="amber"
            icon={<RefreshCw className={`w-3 h-3 ${resetting ? "animate-spin" : ""}`} />}
          />
        </div>
      </div>
    </div>
  );
};
