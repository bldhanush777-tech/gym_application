"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  AlertTriangle,
  IndianRupee,
  ShieldAlert,
  Dumbbell,
  Clock,
  ArrowUpRight,
  RefreshCw,
  Send,
  MessageSquare,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { DashboardMetrics, ClientMember } from "@/types";
import { useApp } from "@/context/AppContext";
import {
  formatCurrency,
  formatDate,
  getDaysRemaining,
  buildWhatsAppReminderUrl,
} from "@/lib/utils";
import { SkeletonHandoff, MagneticButton } from "@/components/ui/MotionPrimitives";

export default function DashboardPage() {
  const { clients: globalClients, openClientDrawer, openQuickRenew, refreshData } = useApp();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [expiringRadar, setExpiringRadar] = useState<ClientMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [reminderSendingId, setReminderSendingId] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [resMetrics, resClients] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/clients?status=EXPIRING_SOON"),
      ]);
      if (resMetrics.ok) {
        const data = await resMetrics.json();
        setMetrics(data);
      }
      if (resClients.ok) {
        const clients: ClientMember[] = await resClients.json();
        // filter clients expiring within 7 days
        const radar = clients.filter((c) => {
          const days = getDaysRemaining(c.endDate);
          return days >= 0 && days <= 7;
        });
        setExpiringRadar(radar);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [globalClients]);

  const handleWhatsAppReminder = async (client: ClientMember) => {
    setReminderSendingId(client.id);
    const daysLeft = getDaysRemaining(client.endDate);
    const waUrl = buildWhatsAppReminderUrl(
      client.phone,
      client.name,
      daysLeft,
      formatDate(client.endDate)
    );

    try {
      await fetch("/api/reminders/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: client.id, channel: "WHATSAPP" }),
      });
      window.open(waUrl, "_blank");
      await fetchDashboardData();
      await refreshData();
    } catch (e) {
      window.open(waUrl, "_blank");
    } finally {
      setReminderSendingId(null);
    }
  };

  const activeCount = metrics?.totalActiveMembers ?? 0;
  const expiringCountVal = metrics?.expiringWithin7Days ?? 0;
  const monthRev = metrics?.monthlyRevenue ?? 0;
  const targetRev = 150000;
  const targetPct = Math.min(100, Math.round((monthRev / targetRev) * 100));

  const kpis = [
    {
      label: "Total Active Members",
      value: activeCount,
      sub: activeCount === 0 ? "Ready for first member enrollment" : `${metrics?.membershipBreakdown.frozen ?? 0} frozen • ${metrics?.membershipBreakdown.expired ?? 0} expired`,
      icon: Users,
      trend: activeCount === 0 ? "Clean DB" : "Live",
      isPositive: true,
      accent: "text-white",
      bg: "bg-carbon-850",
      border: "border-hairline",
    },
    {
      label: "Expiring Within 7 Days",
      value: expiringCountVal,
      sub: expiringCountVal > 0 ? "Urgent Renewal Radar Active" : "No imminent expirations",
      icon: AlertTriangle,
      trend: expiringCountVal > 0 ? "Critical" : "Clear",
      isPositive: expiringCountVal === 0,
      accent: "text-status-expiring",
      bg: expiringCountVal > 0 ? "bg-status-expiring/5 shadow-amber-glow" : "bg-carbon-850",
      border: expiringCountVal > 0 ? "border-status-expiring/30" : "border-hairline",
      isHighlighted: expiringCountVal > 0,
    },
    {
      label: "Monthly Revenue Collected",
      value: formatCurrency(monthRev),
      sub: `Target: ₹1,50,000 (${targetPct}% reached)`,
      icon: IndianRupee,
      trend: `${(metrics?.revenueChangePercent ?? 0) >= 0 ? "+" : ""}${metrics?.revenueChangePercent ?? 0}%`,
      isPositive: true,
      accent: "text-volt",
      bg: "bg-carbon-850",
      border: "border-hairline",
    },
    {
      label: "Staff On Duty Today",
      value: `${metrics?.staffOnDutyToday.totalOnDuty ?? 0} / ${metrics?.staffOnDutyToday.totalStaff ?? 0}`,
      sub: `${metrics?.staffOnDutyToday.trainersOnDuty ?? 0} Coaches • ${metrics?.staffOnDutyToday.labourOnDuty ?? 0} Facility Staff`,
      icon: Dumbbell,
      trend: "Roll-Call Live",
      isPositive: true,
      accent: "text-emerald-400",
      bg: "bg-carbon-850",
      border: "border-hairline",
    },
  ];

  return (
    <SkeletonHandoff
      isLoading={loading && !metrics}
      handoffKey="dashboard-live"
      skeleton={
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-48 bg-carbon-800 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-carbon-850 rounded-2xl border border-hairline" />
            ))}
          </div>
          <div className="h-48 bg-carbon-850 rounded-2xl border border-hairline" />
        </div>
      }
    >
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white tracking-tight">
              Command Center
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-volt/10 text-volt text-[11px] font-mono font-bold uppercase border border-volt/20">
              Live Operations
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Real-time membership metrics, automated renewal telemetry, and personnel status.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-carbon-850 hover:bg-carbon-800 border border-hairline text-xs font-mono text-carbon-300 hover:text-white transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* 40ms Staggered KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className={`p-5 rounded-2xl ${kpi.bg} ${kpi.border} border transition-all duration-200 hover:border-hairline-bright flex flex-col justify-between relative overflow-hidden`}
            >
              {kpi.isHighlighted && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-status-expiring/10 blur-2xl pointer-events-none rounded-full" />
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-carbon-400 font-medium">
                  {kpi.label}
                </span>
                <div
                  className={`p-2 rounded-xl bg-carbon-800 border border-hairline ${
                    kpi.isHighlighted ? "text-status-expiring border-status-expiring/40" : "text-carbon-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-4">
                <div className={`text-2xl sm:text-3xl font-extrabold font-mono-numbers ${kpi.accent}`}>
                  {kpi.value}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className="text-carbon-400 truncate">{kpi.sub}</span>
                  <span
                    className={`font-mono font-semibold px-1.5 py-0.5 rounded text-[10px] ${
                      kpi.isHighlighted
                        ? "bg-status-expiring/20 text-status-expiring"
                        : "bg-status-active/10 text-status-active"
                    }`}
                  >
                    {kpi.trend}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Urgent Renewal Radar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.16 }}
        className="p-6 rounded-2xl bg-carbon-850 border border-status-expiring/30 relative overflow-hidden shadow-card-subtle"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-status-expiring/10 border border-status-expiring/30 text-status-expiring">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold font-heading text-white">
                  Urgent Renewal Radar (≤ 7 Days)
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-status-expiring text-carbon-950 font-mono font-extrabold text-[10px]">
                  {expiringRadar.length} AT RISK
                </span>
              </div>
              <p className="text-xs text-carbon-400">
                Actionable subscriptions expiring within 7 days. Instant one-click WhatsApp reminder & Quick Renew chaining.
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-carbon-400">
            Engine scan schedule: <span className="text-volt">9:00 AM IST Daily</span>
          </div>
        </div>

        {/* Radar Members Table / Cards */}
        {expiringRadar.length === 0 ? (
          <div className="p-8 text-center text-carbon-400 text-xs font-mono">
            🎉 No subscriptions expiring within 7 days. All members are active and current!
          </div>
        ) : (
          <div className="mt-4 divide-y divide-hairline">
            {expiringRadar.map((client) => {
              const daysLeft = getDaysRemaining(client.endDate);
              return (
                <div
                  key={client.id}
                  className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-carbon-800/40 px-3 rounded-xl transition-colors"
                >
                  {/* Member Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-carbon-800 border border-hairline flex items-center justify-center font-bold text-xs text-white">
                      {client.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openClientDrawer(client)}
                          className="font-bold text-sm text-white hover:text-volt transition-colors truncate text-left"
                        >
                          {client.name}
                        </button>
                        <span className="text-[11px] font-mono text-carbon-400">
                          {client.memberId}
                        </span>
                      </div>
                      <p className="text-xs text-carbon-400">
                        {client.packageName} • {client.phone}
                      </p>
                    </div>
                  </div>

                  {/* Expiration Telemetry */}
                  <div className="flex items-center gap-6">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] font-mono text-carbon-400 uppercase block">
                        Expires On
                      </span>
                      <span className="text-xs font-mono font-bold text-white">
                        {formatDate(client.endDate)}
                      </span>
                    </div>

                    <div className="text-left md:text-right">
                      <span className="text-[10px] font-mono text-carbon-400 uppercase block">
                        Days Remaining
                      </span>
                      <span
                        className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                          daysLeft === 0
                            ? "bg-rose-500/20 text-rose-400"
                            : daysLeft <= 3
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-status-expiring/20 text-status-expiring"
                        }`}
                      >
                        {daysLeft === 0 ? "Expires Today" : `${daysLeft} Days Left`}
                      </span>
                    </div>

                    {client.pendingBalance > 0 && (
                      <div className="text-left md:text-right">
                        <span className="text-[10px] font-mono text-carbon-400 uppercase block">
                          Pending Bal.
                        </span>
                        <span className="text-xs font-mono text-status-expiring font-bold">
                          {formatCurrency(client.pendingBalance)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleWhatsAppReminder(client)}
                      disabled={reminderSendingId === client.id}
                      title="Send WhatsApp renewal alert and open chat"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366] text-xs font-medium transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{reminderSendingId === client.id ? "Sending..." : "WhatsApp"}</span>
                    </button>

                    <MagneticButton
                      onClick={() => openQuickRenew(client)}
                      className="px-3.5 py-1.5 rounded-lg bg-volt hover:bg-volt-hover text-carbon-950 text-xs font-bold transition-colors shadow-volt-glow"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Quick Renew</span>
                    </MagneticButton>

                    <button
                      onClick={() => openClientDrawer(client)}
                      className="p-1.5 rounded-lg text-carbon-400 hover:text-white hover:bg-carbon-800 transition-colors"
                      title="View Profile Drawer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Charts Section: Revenue Curve & Retention Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Curve */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="p-6 rounded-2xl bg-carbon-850 border border-hairline"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold font-heading text-white">
                Monthly Revenue Trajectory
              </h3>
              <p className="text-xs text-carbon-400">
                Gross collections across renewals, new enrollments, and PT
              </p>
            </div>
            <span className="text-xs font-mono text-volt flex items-center gap-1 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" /> +12.8% MoM
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.revenueTrend || []}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E5FF00" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#E5FF00" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="period"
                  stroke="#4B5565"
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                />
                <YAxis
                  stroke="#4B5565"
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#12161C",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontFamily: "JetBrains Mono",
                    fontSize: "12px",
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#E5FF00"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Retention Telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="p-6 rounded-2xl bg-carbon-850 border border-hairline"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold font-heading text-white">
                Member Retention & Active Roster
              </h3>
              <p className="text-xs text-carbon-400">
                Retention curve maintaining 93.6% streak across current quarter
              </p>
            </div>
            <span className="text-xs font-mono text-status-active font-semibold">
              93.6% Retention
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics?.retentionTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="month"
                  stroke="#4B5565"
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                />
                <YAxis
                  stroke="#4B5565"
                  domain={[75, 100]}
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#12161C",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontFamily: "JetBrains Mono",
                    fontSize: "12px",
                  }}
                  formatter={(val: any) => [`${val}%`, "Retention Rate"]}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ fill: "#10B981", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Real-time Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28 }}
        className="p-6 rounded-2xl bg-carbon-850 border border-hairline"
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-hairline">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-volt" />
            <h3 className="text-base font-bold font-heading text-white">
              Real-Time Operations Feed
            </h3>
          </div>
          <span className="text-xs font-mono text-carbon-400">
            Automated Audit & Transaction Log
          </span>
        </div>

        <div className="space-y-3">
          {metrics?.recentActivities.map((act) => (
            <div
              key={act.id}
              className="p-3 rounded-xl bg-carbon-900 border border-hairline flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    act.badgeColor === "emerald"
                      ? "bg-status-active"
                      : act.badgeColor === "volt"
                      ? "bg-volt"
                      : act.badgeColor === "crimson"
                      ? "bg-crimson"
                      : act.badgeColor === "cyan"
                      ? "bg-status-frozen"
                      : "bg-status-expiring"
                  }`}
                />
                <div>
                  <p className="font-semibold text-white">{act.title}</p>
                  <p className="text-carbon-400 mt-0.5">{act.description}</p>
                </div>
              </div>
              <div className="text-right shrink-0 font-mono text-carbon-500 text-[11px]">
                <span>{act.actor}</span> • <span>{formatDate(act.timestamp, "hh:mm a")}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
    </SkeletonHandoff>
  );
}
