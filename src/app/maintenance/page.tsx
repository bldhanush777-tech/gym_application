"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Filter,
  X,
  User,
  ArrowRight,
} from "lucide-react";
import { MaintenanceTicket, TicketStatus, TicketPriority, TicketCategory } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  MagneticButton,
  TabPillGlide,
  SkeletonHandoff,
} from "@/components/ui/MotionPrimitives";

export default function MaintenancePage() {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [equipmentName, setEquipmentName] = useState("");
  const [category, setCategory] = useState<TicketCategory>("CARDIO");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [reportedBy, setReportedBy] = useState("Floor Staff");
  const [assignedStaff, setAssignedStaff] = useState("Manish Solanki");
  const [issueDescription, setIssueDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/maintenance");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (e) {
      console.error("Fetch tickets failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleUpdateStatus = async (ticketId: string, newStatus: TicketStatus) => {
    try {
      await fetch(`/api/maintenance/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      await fetchTickets();
    } catch (e) {
      alert("Error updating ticket status");
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        equipmentName,
        category,
        priority,
        reportedBy,
        assignedToStaffName: assignedStaff,
        issueDescription,
      };

      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEquipmentName("");
        setIssueDescription("");
        await fetchTickets();
      }
    } catch (e) {
      alert("Error creating ticket");
    } finally {
      setSaving(false);
    }
  };

  const filteredTickets =
    statusFilter === "ALL"
      ? tickets
      : tickets.filter((t) => t.status === statusFilter);

  const priorityColors: Record<TicketPriority, string> = {
    LOW: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    MEDIUM: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    HIGH: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    URGENT: "bg-crimson/20 text-crimson border-crimson/40 animate-pulse",
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Equipment Maintenance Ticket Tracker
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-volt/10 text-volt border border-volt/20">
              {tickets.filter((t) => t.status !== "FIXED").length} Open Tickets
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Lifter safety, cardio motor calibration, and cable pulley inspection workflow progressing from Open to Fixed.
          </p>
        </div>

        <MagneticButton
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Equipment Issue</span>
        </MagneticButton>
      </div>

      {/* Filter Tabs with Pill Glide */}
      <TabPillGlide
        layoutId="maintenance-tabs"
        variant="carbon"
        activeValue={statusFilter}
        onChange={setStatusFilter}
        className="font-mono"
        tabs={[
          { value: "ALL", label: "ALL TICKETS" },
          { value: "OPEN", label: "OPEN" },
          { value: "IN_PROGRESS", label: "IN PROGRESS" },
          { value: "FIXED", label: "FIXED / RESOLVED" },
        ]}
      />

      {/* Tickets List with Skeleton Handoff */}
      <SkeletonHandoff
        isLoading={loading && tickets.length === 0}
        handoffKey={`tickets-${statusFilter}`}
        skeleton={
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((c) => (
              <div key={c} className="h-44 rounded-2xl bg-carbon-850 border border-hairline" />
            ))}
          </div>
        }
      >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTickets.map((ticket, idx) => (
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
            className={`p-5 rounded-2xl bg-carbon-850 border transition-all flex flex-col justify-between ${
              ticket.status === "FIXED"
                ? "border-hairline opacity-75"
                : ticket.priority === "URGENT"
                ? "border-crimson/40 shadow-crimson-glow"
                : "border-hairline hover:border-hairline-bright"
            }`}
          >
            <div>
              {/* Ticket Top Meta */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <span className="text-[10px] font-mono text-carbon-500 uppercase">
                    {ticket.ticketNumber} • Reported {formatDate(ticket.reportedDate)}
                  </span>
                  <h3 className="font-bold text-base text-white font-heading mt-0.5">
                    {ticket.equipmentName}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${
                      priorityColors[ticket.priority]
                    }`}
                  >
                    {ticket.priority}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${
                      ticket.status === "FIXED"
                        ? "bg-status-active/15 text-status-active border-status-active/30"
                        : ticket.status === "IN_PROGRESS"
                        ? "bg-status-expiring/15 text-status-expiring border-status-expiring/30"
                        : "bg-carbon-800 text-carbon-300 border-hairline"
                    }`}
                  >
                    {ticket.status.replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* Category & Description */}
              <div className="mb-3">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-carbon-800 text-carbon-400 border border-hairline">
                  {ticket.category}
                </span>
                <p className="text-xs text-carbon-300 mt-2 bg-carbon-900 p-3 rounded-xl border border-hairline">
                  {ticket.issueDescription}
                </p>
              </div>

              {/* Resolution Notes if fixed */}
              {ticket.resolutionNotes && (
                <div className="p-2.5 rounded-lg bg-carbon-900/60 border border-hairline text-[11px] text-carbon-400 mb-3">
                  <span className="text-status-active font-semibold block">Resolution Notes:</span>
                  {ticket.resolutionNotes}
                </div>
              )}

              {/* Assignment info */}
              <div className="text-[11px] font-mono text-carbon-400 flex items-center justify-between">
                <span>By: {ticket.reportedBy}</span>
                <span>Assigned: {ticket.assignedToStaffName || "Unassigned"}</span>
              </div>
            </div>

            {/* Status Transition Action Buttons */}
            <div className="pt-4 mt-4 border-t border-hairline flex items-center justify-between">
              <span className="text-[10px] font-mono text-carbon-500 uppercase">
                Progress Pipeline
              </span>
              <div className="flex items-center gap-1.5">
                {ticket.status !== "OPEN" && (
                  <button
                    onClick={() => handleUpdateStatus(ticket.id, "OPEN")}
                    className="px-2.5 py-1 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 text-[11px] font-mono"
                  >
                    Reopen
                  </button>
                )}
                {ticket.status !== "IN_PROGRESS" && (
                  <button
                    onClick={() => handleUpdateStatus(ticket.id, "IN_PROGRESS")}
                    className="px-2.5 py-1 rounded-lg bg-status-expiring/15 hover:bg-status-expiring/25 text-status-expiring border border-status-expiring/30 text-[11px] font-mono font-medium"
                  >
                    In Progress
                  </button>
                )}
                {ticket.status !== "FIXED" && (
                  <button
                    onClick={() => handleUpdateStatus(ticket.id, "FIXED")}
                    className="px-2.5 py-1 rounded-lg bg-status-active/15 hover:bg-status-active/25 text-status-active border border-status-active/30 text-[11px] font-mono font-bold"
                  >
                    Mark Fixed
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      </SkeletonHandoff>

      {/* Modal for Creating New Ticket */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-hairline bg-carbon-900 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-heading">
                Report Equipment Breakdown
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Equipment Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Matrix Treadmill #03 or Smith Machine"
                  value={equipmentName}
                  onChange={(e) => setEquipmentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Equipment Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TicketCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="CARDIO">Cardio</option>
                    <option value="FREE_WEIGHTS">Free Weights</option>
                    <option value="CABLES">Cables & Pulleys</option>
                    <option value="FACILITY_HVAC">Facility & HVAC</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent (Safety Risk)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Reported By
                  </label>
                  <input
                    type="text"
                    value={reportedBy}
                    onChange={(e) => setReportedBy(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Assigned Technician
                  </label>
                  <input
                    type="text"
                    value={assignedStaff}
                    onChange={(e) => setAssignedStaff(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Issue Description & Diagnostic *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail symptoms: e.g. cable fraying, burning odor, motor belt slip..."
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt resize-none"
                />
              </div>

              <div className="pt-3 border-t border-hairline flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow"
                >
                  {saving ? "Logging..." : "Create Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
