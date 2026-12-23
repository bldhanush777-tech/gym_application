"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ClockAlert,
  Play,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Mail,
  MessageSquare,
  ShieldCheck,
  Calendar,
  Send,
  Zap,
} from "lucide-react";
import { ReminderLog } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  ProgressActionButton,
  SkeletonHandoff,
  ActionButtonState,
} from "@/components/ui/MotionPrimitives";

export default function ExpiryEnginePage() {
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanState, setScanState] = useState<ActionButtonState>("idle");
  const [lastScanResult, setLastScanResult] = useState<any>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reminders");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error("Fetch reminder logs failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleRunManualScan = async () => {
    setScanState("loading");
    setLastScanResult(null);
    try {
      const res = await fetch("/api/cron/trigger", { method: "POST" });
      if (!res.ok) throw new Error("Scan failed");
      const data = await res.json();
      setLastScanResult(data.result);
      await fetchLogs();
      setScanState("success");
      setTimeout(() => setScanState("idle"), 2400);
    } catch {
      setScanState("error");
      setTimeout(() => setScanState("idle"), 2400);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Automated 7-Day Expiry Reminder Engine
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-status-active/15 text-status-active border border-status-active/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-status-active animate-pulse" />
              Cron Engine Active
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Autonomous 9:00 AM IST (Asia/Kolkata) background daemon scanning 7-day deadlines, sending WhatsApp and Email alerts, and marking midnight expirations.
          </p>
        </div>

        {/* Trigger Button (Morphs into Live Scan Progress) */}
        <ProgressActionButton
          status={scanState}
          onClick={handleRunManualScan}
          idleLabel="Trigger Engine Scan Now"
          loadingLabel="Scanning MongoDB..."
          successLabel="Scan Complete"
          errorLabel="Scan Failed"
          idleIcon={<Zap className="w-4 h-4 fill-current" />}
          className="self-start sm:self-auto"
        />
      </div>

      {/* Engine Architecture & Schedule Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-carbon-850 border border-hairline flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase text-carbon-400">
                Primary Scan Cycle
              </span>
              <span className="px-2 py-0.5 rounded bg-volt/10 text-volt text-[10px] font-mono font-bold">
                Daily 9:00 AM
              </span>
            </div>
            <h3 className="font-bold text-white text-sm font-heading">
              7-Day Expiry Warning Dispatch
            </h3>
            <p className="text-xs text-carbon-400 mt-1">
              Filters <code className="text-volt">daysLeft === 7</code> &amp;{" "}
              <code className="text-volt">sevenDaySent === false</code>, promotes to{" "}
              <span className="text-status-expiring font-mono">EXPIRING_SOON</span>, and delivers
              WhatsApp and Nodemailer emails.
            </p>
          </div>
          <div className="pt-3 mt-3 border-t border-hairline text-[10px] font-mono text-carbon-500">
            Cron: <code className="text-carbon-300">0 9 * * *</code> (Asia/Kolkata)
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-carbon-850 border border-hairline flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase text-carbon-400">
                Secondary Nudge
              </span>
              <span className="px-2 py-0.5 rounded bg-status-expiring/10 text-status-expiring text-[10px] font-mono font-bold">
                Daily 9:00 AM
              </span>
            </div>
            <h3 className="font-bold text-white text-sm font-heading">
              3-Day Follow-Up Protocol
            </h3>
            <p className="text-xs text-carbon-400 mt-1">
              Sends urgent urgency follow-up notice when 3 days remain to lifters who haven't renewed yet.
            </p>
          </div>
          <div className="pt-3 mt-3 border-t border-hairline text-[10px] font-mono text-carbon-500">
            Deduplication: <code className="text-carbon-300">threeDaySent: true</code>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-carbon-850 border border-hairline flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase text-carbon-400">
                Midnight Deadline
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[10px] font-mono font-bold">
                00:01 AM Daily
              </span>
            </div>
            <h3 className="font-bold text-white text-sm font-heading">
              Overdue Expiration Scrubber
            </h3>
            <p className="text-xs text-carbon-400 mt-1">
              Automatically transitions overdue passes to{" "}
              <span className="text-rose-400 font-mono">EXPIRED</span> immediately past midnight
              deadline.
            </p>
          </div>
          <div className="pt-3 mt-3 border-t border-hairline text-[10px] font-mono text-carbon-500">
            Cron: <code className="text-carbon-300">1 0 * * *</code> (Asia/Kolkata)
          </div>
        </div>
      </div>

      {/* Scan Result Feedback Card (When triggered) */}
      {lastScanResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-carbon-850 border border-volt/30 shadow-volt-glow"
        >
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-hairline">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-volt" />
              <h3 className="font-bold text-white text-sm font-heading">
                Manual Engine Scan Completed Successfully
              </h3>
            </div>
            <span className="text-xs font-mono text-carbon-400">
              {formatDate(lastScanResult.timestamp, "hh:mm:ss a")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
              <span className="text-carbon-400 text-[10px] block">TOTAL SCANNED</span>
              <span className="text-lg font-bold text-white">{lastScanResult.scannedCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-carbon-900 border border-status-expiring/30">
              <span className="text-status-expiring text-[10px] block">7-DAY EXPIRING FOUND</span>
              <span className="text-lg font-bold text-status-expiring">
                {lastScanResult.expiring7DaysFound}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
              <span className="text-volt text-[10px] block">REMINDERS SENT</span>
              <span className="text-lg font-bold text-volt">{lastScanResult.remindersSent}</span>
            </div>
            <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
              <span className="text-rose-400 text-[10px] block">OVERDUE MARKED EXPIRED</span>
              <span className="text-lg font-bold text-rose-400">
                {lastScanResult.overdueMarkedExpired}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* ReminderLog Collection Telemetry Table */}
      <div className="rounded-2xl bg-carbon-850 border border-hairline overflow-hidden shadow-card-subtle">
        <div className="p-4 border-b border-hairline bg-carbon-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClockAlert className="w-4 h-4 text-volt" />
            <h3 className="text-sm font-bold font-heading text-white">
              ReminderLog Telemetry Stream ({logs.length})
            </h3>
          </div>
          <button
            onClick={fetchLogs}
            className="text-xs font-mono text-carbon-400 hover:text-white flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Refresh Logs
          </button>
        </div>

        <SkeletonHandoff
          isLoading={loading && logs.length === 0}
          handoffKey="cron-logs"
          skeleton={
            <div className="p-6 space-y-3 animate-pulse">
              {[1, 2, 3].map((r) => (
                <div key={r} className="h-10 rounded-xl bg-carbon-900" />
              ))}
            </div>
          }
        >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-carbon-900/40 text-carbon-400 font-mono uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Member Info</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Trigger Type</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Delivery Status</th>
                <th className="py-3 px-4">Payload Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-carbon-500 font-mono">
                    No reminder alerts logged yet. Run a scan to trigger automated reminders!
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-carbon-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-white block">{log.memberName}</span>
                      <span className="text-[10px] font-mono text-carbon-400">
                        {log.memberId} • {log.recipientContact}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="flex items-center gap-1 text-white">
                        {log.channel === "WHATSAPP" || log.channel === "BOTH" ? (
                          <MessageSquare className="w-3 h-3 text-[#25D366]" />
                        ) : null}
                        {log.channel === "EMAIL" || log.channel === "BOTH" ? (
                          <Mail className="w-3 h-3 text-volt" />
                        ) : null}
                        <span>{log.channel}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-carbon-800 text-carbon-300 border border-hairline uppercase">
                        {log.triggerType.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-carbon-400">
                      {formatDate(log.sentAt, "dd MMM yyyy, hh:mm a")}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-status-active/15 text-status-active border border-status-active/30">
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-[11px] text-carbon-300 font-mono">
                      {log.previewMessage}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </SkeletonHandoff>
      </div>
    </div>
  );
}
