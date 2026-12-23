"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  CheckCircle,
  Calendar,
  Check,
  Clock,
  Sparkles,
  Save,
  Users,
  Dumbbell,
  Hammer,
} from "lucide-react";
import { AttendanceRecord, RollCallStatus } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  ProgressActionButton,
  SkeletonHandoff,
  ActionButtonState,
} from "@/components/ui/MotionPrimitives";

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<ActionButtonState>("idle");

  const fetchAttendance = async (date: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/attendance?date=${date}`);
      if (res.ok) {
        const data = await res.json();
        setRecords(data);
      }
    } catch (e) {
      console.error("Fetch attendance failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance(selectedDate);
  }, [selectedDate]);

  const handleStatusChange = (personnelId: string, status: RollCallStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.personnelId === personnelId ? { ...r, status } : r))
    );
  };

  const handleNotesChange = (personnelId: string, notes: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.personnelId === personnelId ? { ...r, notes } : r))
    );
  };

  const handleMarkAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: "PRESENT" as RollCallStatus })));
  };

  const handleSaveBulk = async () => {
    setSaveState("loading");
    try {
      const payload = {
        date: selectedDate,
        records: records.map((r) => ({
          personnelId: r.personnelId,
          status: r.status,
          notes: r.notes || "",
        })),
      };

      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Save failed");
      setSaveState("success");
      setTimeout(() => setSaveState("idle"), 2600);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 2600);
    }
  };

  // Group by category
  const trainers = records.filter((r) => r.personnelType === "TRAINER");
  const labours = records.filter((r) => r.personnelType === "LABOUR");

  const presentCount = records.filter(
    (r) => r.status === "PRESENT" || r.status === "HALF_DAY"
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Daily Roll-Call Attendance
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-volt/10 text-volt border border-volt/20">
              {presentCount} / {records.length} On Duty
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Unified one-tap bulk daily roll-call attendance shared across Coaches and Facility Personnel.
          </p>
        </div>

        {/* Date Selector & Mass Actions */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-2 bg-carbon-850 px-3 py-1.5 rounded-xl border border-hairline text-xs font-mono text-white">
            <Calendar className="w-3.5 h-3.5 text-volt" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-white outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={handleMarkAllPresent}
            className="px-3 py-2 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-hairline text-xs font-mono text-carbon-200 hover:text-white transition-colors"
          >
            Mark All Present
          </button>

          <ProgressActionButton
            status={saveState}
            onClick={handleSaveBulk}
            idleLabel="Lock Roll-Call"
            loadingLabel="Syncing Roll-Call..."
            successLabel="Saved!"
            errorLabel="Retry Save"
            idleIcon={<Save className="w-4 h-4" />}
          />
        </div>
      </div>

      <SkeletonHandoff
        isLoading={loading && records.length === 0}
        handoffKey={`attendance-${selectedDate}`}
        skeleton={
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {[1, 2].map((col) => (
              <div key={col} className="h-72 rounded-2xl bg-carbon-850 border border-hairline p-5 space-y-3">
                <div className="h-5 w-44 bg-carbon-800 rounded" />
                <div className="h-14 rounded-xl bg-carbon-900" />
                <div className="h-14 rounded-xl bg-carbon-900" />
                <div className="h-14 rounded-xl bg-carbon-900" />
              </div>
            ))}
          </div>
        }
      >
      {/* Grid: Coaches Column & Labour Staff Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Trainers Pillar */}
        <div className="p-5 rounded-2xl bg-carbon-850 border border-hairline">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-hairline">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-volt" />
              <h3 className="text-sm font-bold font-heading text-white">
                Coaching Staff Roster ({trainers.length})
              </h3>
            </div>
            <span className="text-[11px] font-mono text-carbon-400">
              {trainers.filter((t) => t.status === "PRESENT").length} Present
            </span>
          </div>

          <div className="space-y-3">
            {trainers.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-carbon-900 border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{item.personnelName}</span>
                    <span className="text-[10px] font-mono text-carbon-400 px-1.5 py-0.5 rounded bg-carbon-800">
                      {item.shift}
                    </span>
                  </div>
                  <input
                    type="text"
                    placeholder="Add shift remark / note..."
                    value={item.notes || ""}
                    onChange={(e) => handleNotesChange(item.personnelId, e.target.value)}
                    className="mt-1.5 w-full bg-transparent border-b border-hairline text-[11px] text-carbon-300 placeholder-carbon-600 outline-none focus:border-volt"
                  />
                </div>

                {/* Status Toggle Buttons with Pill Glide */}
                <div className="flex items-center gap-1 shrink-0 bg-carbon-950/60 p-1 rounded-xl border border-hairline">
                  {(
                    [
                      { id: "PRESENT", label: "P", full: "Present", pill: "bg-status-active", text: "text-carbon-950 font-bold" },
                      { id: "HALF_DAY", label: "HD", full: "Half-Day", pill: "bg-status-expiring", text: "text-carbon-950 font-bold" },
                      { id: "ABSENT", label: "A", full: "Absent", pill: "bg-status-expired", text: "text-white font-bold" },
                      { id: "PAID_LEAVE", label: "PL", full: "Paid Leave", pill: "bg-cyan-500", text: "text-carbon-950 font-bold" },
                    ] as const
                  ).map((btn) => {
                    const isActive = item.status === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => handleStatusChange(item.personnelId, btn.id)}
                        className={`relative px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                          isActive ? btn.text : "text-carbon-400 hover:text-white"
                        }`}
                        title={btn.full}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`roll-${item.personnelId}`}
                            transition={{ type: "spring", stiffness: 480, damping: 32 }}
                            className={`absolute inset-0 rounded-lg ${btn.pill}`}
                          />
                        )}
                        <span className="relative z-10">{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Labour & Facility Pillar */}
        <div className="p-5 rounded-2xl bg-carbon-850 border border-hairline">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-hairline">
            <div className="flex items-center gap-2">
              <Hammer className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-heading text-white">
                Facility & Labour Staff ({labours.length})
              </h3>
            </div>
            <span className="text-[11px] font-mono text-carbon-400">
              {labours.filter((l) => l.status === "PRESENT").length} Present
            </span>
          </div>

          <div className="space-y-3">
            {labours.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-carbon-900 border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{item.personnelName}</span>
                    <span className="text-[10px] font-mono text-carbon-400 px-1.5 py-0.5 rounded bg-carbon-800">
                      {item.role.replace("_", " ")}
                    </span>
                  </div>
                  <input
                    type="text"
                    placeholder="Add shift remark / note..."
                    value={item.notes || ""}
                    onChange={(e) => handleNotesChange(item.personnelId, e.target.value)}
                    className="mt-1.5 w-full bg-transparent border-b border-hairline text-[11px] text-carbon-300 placeholder-carbon-600 outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Status Toggle Buttons with Pill Glide */}
                <div className="flex items-center gap-1 shrink-0 bg-carbon-950/60 p-1 rounded-xl border border-hairline">
                  {(
                    [
                      { id: "PRESENT", label: "P", full: "Present", pill: "bg-status-active", text: "text-carbon-950 font-bold" },
                      { id: "HALF_DAY", label: "HD", full: "Half-Day", pill: "bg-status-expiring", text: "text-carbon-950 font-bold" },
                      { id: "ABSENT", label: "A", full: "Absent", pill: "bg-status-expired", text: "text-white font-bold" },
                      { id: "PAID_LEAVE", label: "PL", full: "Paid Leave", pill: "bg-cyan-500", text: "text-carbon-950 font-bold" },
                    ] as const
                  ).map((btn) => {
                    const isActive = item.status === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => handleStatusChange(item.personnelId, btn.id)}
                        className={`relative px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                          isActive ? btn.text : "text-carbon-400 hover:text-white"
                        }`}
                        title={btn.full}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`roll-${item.personnelId}`}
                            transition={{ type: "spring", stiffness: 480, damping: 32 }}
                            className={`absolute inset-0 rounded-lg ${btn.pill}`}
                          />
                        )}
                        <span className="relative z-10">{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </SkeletonHandoff>
    </div>
  );
}
