"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Printer,
  PauseCircle,
  PlayCircle,
  MessageSquare,
  ChevronRight,
  Sparkles,
  Layers,
  Dumbbell,
  CheckCircle2,
  Trash2,
  Edit2,
  AlertTriangle,
  X,
  UserPlus,
} from "lucide-react";
import { ClientMember, MembershipStatus, PackageTier } from "@/types";
import { useApp } from "@/context/AppContext";
import {
  ToggleSquash,
  HoldToConfirmButton,
  MagneticButton,
  TabPillGlide,
  SkeletonHandoff,
} from "@/components/ui/MotionPrimitives";
import {
  formatCurrency,
  formatDate,
  getDaysRemaining,
  buildWhatsAppReminderUrl,
} from "@/lib/utils";

export default function ClientsPage() {
  const {
    role,
    clients: globalClients,
    openClientDrawer,
    openQuickRenew,
    openReceipt,
    setIsNewMemberOpen,
    packages,
    refreshData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"DIRECTORY" | "PACKAGES">("DIRECTORY");
  const [clients, setClients] = useState<ClientMember[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Package Form State
  const [isPkgModalOpen, setIsPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<PackageTier | null>(null);
  const [pkgName, setPkgName] = useState("");
  const [pkgDays, setPkgDays] = useState(30);
  const [pkgPrice, setPkgPrice] = useState(2500);
  const [pkgPt, setPkgPt] = useState(false);
  const [pkgDesc, setPkgDesc] = useState("");
  const [pkgFeatures, setPkgFeatures] = useState("Locker access, Shower, Gym floor");
  const [pkgSaving, setPkgSaving] = useState(false);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/clients", window.location.origin);
      if (statusFilter !== "ALL") url.searchParams.set("status", statusFilter);
      if (searchQuery) url.searchParams.set("search", searchQuery);

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setClients(data);
      }
    } catch (e) {
      console.error("Fetch clients failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [statusFilter, searchQuery, globalClients]);

  const handleOpenEditPkg = (pkg: PackageTier) => {
    setEditingPkg(pkg);
    setPkgName(pkg.name);
    setPkgDays(pkg.durationDays);
    setPkgPrice(pkg.price);
    setPkgPt(pkg.ptIncluded);
    setPkgDesc(pkg.description);
    setPkgFeatures(pkg.features.join(", "));
    setIsPkgModalOpen(true);
  };

  const handleOpenCreatePkg = () => {
    setEditingPkg(null);
    setPkgName("");
    setPkgDays(30);
    setPkgPrice(2500);
    setPkgPt(false);
    setPkgDesc("");
    setPkgFeatures("Gym floor access, Locker & Shower");
    setIsPkgModalOpen(true);
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setPkgSaving(true);
    try {
      const payload = {
        name: pkgName,
        durationDays: Number(pkgDays),
        price: Number(pkgPrice),
        ptIncluded: pkgPt,
        description: pkgDesc,
        features: pkgFeatures.split(",").map((f) => f.trim()).filter(Boolean),
      };

      if (editingPkg) {
        await fetch(`/api/packages/${editingPkg.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/packages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setIsPkgModalOpen(false);
      await refreshData();
    } catch (e) {
      alert("Error saving package");
    } finally {
      setPkgSaving(false);
    }
  };

  const handleDeletePackage = async (pkgId: string) => {
    if (confirm("Delete this membership package tier?")) {
      try {
        await fetch(`/api/packages/${pkgId}`, { method: "DELETE" });
        await refreshData();
      } catch (e) {
        alert("Failed to delete package");
      }
    }
  };

  const handleClearAllClients = async () => {
    try {
      const res = await fetch("/api/clients", { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to clear clients");
      }
      await fetchClients();
      await refreshData();
    } catch (e: any) {
      alert(e.message || "Failed to clear clients");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Client & Package Management
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-volt/10 text-volt border border-volt/20">
              {clients.length} Members Enrolled
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Membership tier architecture, zero-day-loss quick renewals, pause freezes, and payment ledger.
          </p>
        </div>

        {/* Tab Controls with Pill Glide */}
        <TabPillGlide
          layoutId="clients-view-tabs"
          variant="volt"
          activeValue={activeTab}
          onChange={(v) => setActiveTab(v as "DIRECTORY" | "PACKAGES")}
          tabs={[
            { value: "DIRECTORY", label: "Member Directory" },
            { value: "PACKAGES", label: `Package Tiers (${packages.length})` },
          ]}
          className="self-start sm:self-auto"
        />
      </div>

      {/* VIEW 1: MEMBER DIRECTORY */}
      {activeTab === "DIRECTORY" && (
        <div className="space-y-4">
          {/* Filter Bar & Search */}
          <div className="p-4 rounded-2xl bg-carbon-850 border border-hairline flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-carbon-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by name, phone, or member ID (e.g. MR-2026-0142)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white placeholder-carbon-500 outline-none focus:border-volt transition-colors"
              />
            </div>

            {/* Status Pills with Shared-Element Glide */}
            <TabPillGlide
              layoutId="clients-status-filter"
              variant="carbon"
              activeValue={statusFilter}
              onChange={setStatusFilter}
              className="font-mono text-[11px] uppercase"
              tabs={[
                { value: "ALL", label: "ALL" },
                { value: "ACTIVE", label: "ACTIVE", colorClass: "text-status-active" },
                { value: "EXPIRING_SOON", label: "EXPIRING SOON", colorClass: "text-status-expiring" },
                { value: "EXPIRED", label: "EXPIRED", colorClass: "text-status-expired" },
                { value: "FROZEN", label: "FROZEN", colorClass: "text-status-frozen" },
              ]}
            />

            <div className="flex items-center gap-2 shrink-0">
              {role === "ADMIN" && clients.length > 0 && (
                <HoldToConfirmButton
                  onConfirm={handleClearAllClients}
                  label="Hold to Clear All"
                  holdingLabel="Clearing..."
                  doneLabel="Cleared"
                  variant="danger"
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                  title="Press & hold 0.9s to wipe all clients"
                />
              )}
              <MagneticButton
                onClick={() => setIsNewMemberOpen(true)}
                className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Enroll Member</span>
              </MagneticButton>
            </div>
          </div>

          {/* Members Table with Skeleton Handoff */}
          <SkeletonHandoff
            isLoading={loading && clients.length === 0}
            handoffKey={`clients-table-${statusFilter}`}
            skeleton={
              <div className="rounded-2xl bg-carbon-850 border border-hairline overflow-hidden animate-pulse">
                <div className="h-10 bg-carbon-900/70 border-b border-hairline" />
                <div className="divide-y divide-hairline">
                  {[1, 2, 3, 4].map((row) => (
                    <div key={row} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-carbon-800" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-28 bg-carbon-800 rounded" />
                          <div className="h-2.5 w-20 bg-carbon-900 rounded" />
                        </div>
                      </div>
                      <div className="hidden sm:block h-3 w-24 bg-carbon-800 rounded" />
                      <div className="hidden md:block h-5 w-16 bg-carbon-800 rounded-full" />
                      <div className="h-6 w-24 bg-carbon-800 rounded-lg" />
                    </div>
                  ))}
                </div>
              </div>
            }
          >
          <div className="rounded-2xl bg-carbon-850 border border-hairline overflow-hidden shadow-card-subtle">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-hairline bg-carbon-900/70 text-carbon-400 font-mono uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Member Info</th>
                    <th className="py-3 px-4">Package Tier</th>
                    <th className="py-3 px-4">Validity & Expiry</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Assigned Coach</th>
                    <th className="py-3 px-4">Ledger / Bal.</th>
                    <th className="py-3 px-4 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {loading && clients.length === 0 ? (
                    [1, 2, 3, 4].map((row) => (
                      <tr key={row} className="animate-pulse">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-carbon-800" />
                            <div className="space-y-1.5">
                              <div className="h-3.5 w-28 bg-carbon-800 rounded" />
                              <div className="h-2.5 w-20 bg-carbon-900 rounded" />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4"><div className="h-3 w-24 bg-carbon-800 rounded" /></td>
                        <td className="py-4 px-4"><div className="h-3 w-24 bg-carbon-800 rounded" /></td>
                        <td className="py-4 px-4"><div className="h-5 w-16 bg-carbon-800 rounded-full" /></td>
                        <td className="py-4 px-4"><div className="h-3 w-20 bg-carbon-800 rounded" /></td>
                        <td className="py-4 px-4"><div className="h-3 w-16 bg-carbon-800 rounded" /></td>
                        <td className="py-4 px-4 text-right"><div className="h-6 w-24 bg-carbon-800 rounded-lg ml-auto" /></td>
                      </tr>
                    ))
                  ) : clients.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16">
                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center px-4">
                          <div className="w-14 h-14 rounded-2xl bg-carbon-800 border border-hairline flex items-center justify-center text-volt mb-3.5 shadow-inner">
                            <UserPlus className="w-7 h-7" />
                          </div>
                          <h4 className="text-base font-bold font-heading text-white mb-1">
                            No Members Registered Yet
                          </h4>
                          <p className="text-xs text-carbon-400 font-sans mb-5 leading-relaxed">
                            The client database is clean and empty. You can now enroll your first real member with auto-generated Member ID and custom package assignment.
                          </p>
                          <button
                            onClick={() => setIsNewMemberOpen(true)}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-all"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Enroll First Member</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    clients.map((client, idx) => {
                      const daysLeft = getDaysRemaining(client.endDate);
                      return (
                        <motion.tr
                          key={client.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.03 }}
                          className="hover:bg-carbon-800/50 transition-colors group"
                        >
                          {/* Member Info */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-carbon-800 border border-hairline flex items-center justify-center font-bold text-xs text-white">
                                {client.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </div>
                              <div>
                                <button
                                  onClick={() => openClientDrawer(client)}
                                  className="font-bold text-white hover:text-volt text-left transition-colors"
                                >
                                  {client.name}
                                </button>
                                <p className="text-[11px] font-mono text-carbon-400">
                                  {client.memberId} • {client.phone}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Package Tier */}
                          <td className="py-3.5 px-4 font-mono">
                            <span className="font-semibold text-white block">
                              {client.packageName}
                            </span>
                            <span className="text-[10px] text-carbon-400">
                              {client.durationDays} Days Pass
                            </span>
                          </td>

                          {/* Validity & Expiry */}
                          <td className="py-3.5 px-4 font-mono">
                            <span className="text-white block font-medium">
                              {formatDate(client.endDate)}
                            </span>
                            <span
                              className={`text-[10px] font-bold ${daysLeft < 0
                                  ? "text-rose-400"
                                  : daysLeft <= 7
                                    ? "text-status-expiring"
                                    : "text-status-active"
                                }`}
                            >
                              {daysLeft < 0
                                ? `${Math.abs(daysLeft)}d expired`
                                : `${daysLeft}d remaining`}
                            </span>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${client.status === "ACTIVE"
                                  ? "bg-status-active/20 text-status-active border border-status-active/30"
                                  : client.status === "EXPIRING_SOON"
                                    ? "bg-status-expiring/20 text-status-expiring border border-status-expiring/30"
                                    : client.status === "FROZEN"
                                      ? "bg-status-frozen/20 text-status-frozen border border-status-frozen/30"
                                      : "bg-status-expired/20 text-status-expired border border-status-expired/30"
                                }`}
                            >
                              {client.status.replace("_", " ")}
                            </span>
                          </td>

                          {/* Coach */}
                          <td className="py-3.5 px-4 text-carbon-300">
                            {client.assignedTrainerName || (
                              <span className="text-carbon-500 italic text-[11px]">Floor Guidance</span>
                            )}
                          </td>

                          {/* Ledger & Pending Balance */}
                          <td className="py-3.5 px-4 font-mono">
                            <span className="text-white block font-semibold">
                              {formatCurrency(client.totalAmountPaid)}
                            </span>
                            {client.pendingBalance > 0 ? (
                              <span className="text-[10px] text-status-expiring font-bold">
                                Bal: {formatCurrency(client.pendingBalance)}
                              </span>
                            ) : (
                              <span className="text-[10px] text-carbon-500">Cleared</span>
                            )}
                          </td>

                          {/* Quick Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openQuickRenew(client)}
                                className="px-2.5 py-1 rounded-lg bg-volt/10 hover:bg-volt/20 text-volt border border-volt/30 text-[11px] font-bold font-mono transition-colors"
                                title="Seamless Quick Renew"
                              >
                                Renew
                              </button>
                              <button
                                onClick={() => openReceipt(client)}
                                className="p-1 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white"
                                title="Print Digital Receipt"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => openClientDrawer(client)}
                                className="p-1 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white"
                                title="View Details Drawer"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          </SkeletonHandoff>
        </div>
      )}

      {/* VIEW 2: PACKAGE TIER ARCHITECT */}
      {activeTab === "PACKAGES" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-carbon-400">
              Configure customized membership products, personal training attachments, and pricing.
            </p>
            <MagneticButton
              onClick={handleOpenCreatePkg}
              className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Package Tier</span>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-5 rounded-2xl bg-carbon-850 border border-hairline flex flex-col justify-between hover:border-hairline-bright transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-carbon-400">
                      {pkg.durationDays} Days Pass
                    </span>
                    {pkg.ptIncluded && (
                      <span className="px-2 py-0.5 rounded bg-volt/10 text-volt border border-volt/30 text-[9px] font-mono font-bold uppercase">
                        PT Included
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold font-heading text-white">{pkg.name}</h3>
                  <div className="my-3 text-2xl font-black font-mono text-volt">
                    {formatCurrency(pkg.price)}
                  </div>
                  <p className="text-xs text-carbon-400 mb-4">{pkg.description}</p>

                  <div className="space-y-1.5 border-t border-hairline pt-3">
                    {pkg.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-carbon-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-volt shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-hairline flex items-center justify-between">
                  <span className="text-[10px] font-mono text-carbon-500">
                    ID: {pkg.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditPkg(pkg)}
                      className="p-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white"
                      title="Edit Package"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg.id)}
                      className="p-1.5 rounded-lg bg-carbon-800 hover:bg-rose-900/40 text-carbon-400 hover:text-rose-400"
                      title="Delete Package"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Package Creation / Edit Modal */}
      {isPkgModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-hairline bg-carbon-900 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-heading">
                {editingPkg ? "Edit Package Tier" : "New Membership Tier"}
              </h3>
              <button
                onClick={() => setIsPkgModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Package Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Iron Hypertrophy 90 Days"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    required
                    value={pkgDays}
                    onChange={(e) => setPkgDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Price (INR ₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="pt-1">
                <ToggleSquash
                  checked={pkgPt}
                  onChange={setPkgPt}
                  label="Includes 1-on-1 Personal Training (PT)"
                  description="Routes commission & displays PT badge"
                  size="sm"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Brief description for receipt and dashboard..."
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Features (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Locker, Sauna, Diet chart, Free water..."
                  value={pkgFeatures}
                  onChange={(e) => setPkgFeatures(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div className="pt-3 border-t border-hairline flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPkgModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pkgSaving}
                  className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs"
                >
                  {pkgSaving ? "Saving..." : "Save Tier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
