"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Dumbbell,
  Users,
  Award,
  Clock,
  IndianRupee,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { Trainer, ShiftType } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  MagneticButton,
  HoldToConfirmButton,
  SkeletonHandoff,
} from "@/components/ui/MotionPrimitives";

export default function TrainersPage() {
  const { clients, openClientDrawer } = useApp();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [name, setName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specializations, setSpecializations] = useState("");
  const [certifications, setCertifications] = useState("");
  const [shift, setShift] = useState<ShiftType>("FULL_DAY");
  const [baseSalary, setBaseSalary] = useState("30000");
  const [ptCommissionPercent, setPtCommissionPercent] = useState("20");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/trainers");
      if (res.ok) {
        const data = await res.json();
        setTrainers(data);
      }
    } catch (e) {
      console.error("Fetch trainers failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const handleOpenCreate = () => {
    setEditingTrainer(null);
    setName("");
    setEmployeeCode(`TR-00${trainers.length + 1}`);
    setPhone("9820000000");
    setEmail("coach@musclerepair.com");
    setSpecializations("Hypertrophy, Powerlifting");
    setCertifications("CSCS, ACE-CPT");
    setShift("FULL_DAY");
    setBaseSalary("30000");
    setPtCommissionPercent("20");
    setNotes("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: Trainer) => {
    setEditingTrainer(t);
    setName(t.name);
    setEmployeeCode(t.employeeCode);
    setPhone(t.phone);
    setEmail(t.email);
    setSpecializations(t.specializations.join(", "));
    setCertifications(t.certifications.join(", "));
    setShift(t.shift);
    setBaseSalary(String(t.baseSalary));
    setPtCommissionPercent(String(t.ptCommissionPercent));
    setNotes(t.notes || "");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        employeeCode,
        phone,
        email,
        specializations: specializations.split(",").map((s) => s.trim()).filter(Boolean),
        certifications: certifications.split(",").map((c) => c.trim()).filter(Boolean),
        shift,
        baseSalary: Number(baseSalary) || 25000,
        ptCommissionPercent: Number(ptCommissionPercent) || 20,
        notes,
      };

      if (editingTrainer) {
        await fetch(`/api/trainers/${editingTrainer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/trainers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      await fetchTrainers();
    } catch (e) {
      alert("Error saving trainer profile");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/trainers/${id}`, { method: "DELETE" });
      await fetchTrainers();
    } catch {
      alert("Failed to delete trainer");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Trainer Management Pillar
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-volt/10 text-volt border border-volt/20">
              {trainers.length} Active Coaches
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Track trainer certifications, shift assignments, PT client rosters, base salary, and commission payouts.
          </p>
        </div>

        <MagneticButton
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Coach</span>
        </MagneticButton>
      </div>

      {/* Trainer Roster Cards Grid with Skeleton Handoff */}
      <SkeletonHandoff
        isLoading={loading && trainers.length === 0}
        handoffKey="trainers-grid"
        skeleton={
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {[1, 2].map((c) => (
              <div key={c} className="h-64 rounded-2xl bg-carbon-850 border border-hairline" />
            ))}
          </div>
        }
      >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {trainers.map((trainer, idx) => {
          // Find active PT clients assigned to this trainer
          const assignedClients = clients.filter(
            (c) => c.assignedTrainerId === trainer.id || trainer.assignedClientIds?.includes(c.id)
          );

          // Calculate estimated month PT earnings: base + clients * approx ₹2,500 PT share
          const estimatedPTEarnings =
            assignedClients.length * 6000 * (trainer.ptCommissionPercent / 100);
          const totalMonthEarnings = trainer.baseSalary + estimatedPTEarnings;

          return (
            <motion.div
              key={trainer.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="p-6 rounded-2xl bg-carbon-850 border border-hairline hover:border-hairline-bright transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header info */}
                <div className="flex items-start justify-between pb-4 border-b border-hairline">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-carbon-800 border border-volt/30 flex items-center justify-center font-bold text-volt text-base font-heading">
                      {trainer.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-white font-heading">
                          {trainer.name}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-carbon-800 text-carbon-300 border border-hairline">
                          {trainer.employeeCode}
                        </span>
                      </div>
                      <p className="text-xs text-carbon-400">
                        {trainer.phone} • {trainer.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(trainer)}
                      className="p-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white"
                      title="Edit Coach Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <HoldToConfirmButton
                      onConfirm={() => handleDelete(trainer.id)}
                      label="Hold Remove"
                      holdingLabel="Removing..."
                      doneLabel="Removed"
                      variant="danger"
                      icon={<Trash2 className="w-3 h-3" />}
                      className="!px-2.5 !py-1 !rounded-lg !text-[10px]"
                      title="Press and hold to remove coach"
                    />
                  </div>
                </div>

                {/* Shift & Credentials */}
                <div className="grid grid-cols-2 gap-3 my-4 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
                    <span className="text-[10px] text-carbon-500 uppercase block">
                      Shift Allocation
                    </span>
                    <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-volt" />
                      {trainer.shift === "MORNING"
                        ? "Morning (6 AM - 2 PM)"
                        : trainer.shift === "EVENING"
                        ? "Evening (2 PM - 10 PM)"
                        : "Full Day (Split Coach)"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
                    <span className="text-[10px] text-carbon-500 uppercase block">
                      Certifications
                    </span>
                    <span className="font-semibold text-volt flex items-center gap-1.5 mt-0.5 truncate">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      {trainer.certifications.join(", ") || "Certified Coach"}
                    </span>
                  </div>
                </div>

                {/* Specializations Tags */}
                <div className="mb-4">
                  <span className="text-[10px] font-mono text-carbon-500 uppercase tracking-wider block mb-1.5">
                    Coaching Specializations
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {trainer.specializations.map((spec, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-carbon-800 border border-hairline text-[11px] text-carbon-300"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Assigned PT Roster */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-carbon-500 uppercase tracking-wider">
                      Assigned Personal Training Roster ({assignedClients.length})
                    </span>
                    <span className="text-[10px] font-mono text-volt">
                      {trainer.ptCommissionPercent}% Comm. Per Client
                    </span>
                  </div>

                  {assignedClients.length === 0 ? (
                    <p className="text-xs text-carbon-500 italic p-2.5 rounded-lg bg-carbon-900 border border-hairline">
                      No 1-on-1 personal training clients assigned currently.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {assignedClients.map((client) => (
                        <div
                          key={client.id}
                          className="p-2.5 rounded-lg bg-carbon-900 border border-hairline flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-volt" />
                            <span className="font-semibold text-white">{client.name}</span>
                            <span className="text-[10px] font-mono text-carbon-400">
                              ({client.memberId})
                            </span>
                          </div>
                          <button
                            onClick={() => openClientDrawer(client)}
                            className="text-[10px] text-volt hover:underline font-mono"
                          >
                            View Pass →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Compensation Breakdown Card */}
              <div className="pt-4 border-t border-hairline">
                <div className="p-3 rounded-xl bg-carbon-900/80 border border-hairline flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-carbon-400 uppercase">
                      Base Salary + PT Commission
                    </span>
                    <p className="text-xs text-carbon-300">
                      {formatCurrency(trainer.baseSalary)} base + {trainer.ptCommissionPercent}% PT share
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-carbon-400 uppercase">
                      Est. Monthly Total
                    </span>
                    <p className="text-base font-bold font-mono text-volt">
                      {formatCurrency(totalMonthEarnings)}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      </SkeletonHandoff>

      {/* Modal for Create / Edit Trainer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-hairline bg-carbon-900 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-heading">
                {editingTrainer ? "Edit Coach Profile" : "Register New Fitness Coach"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Coach Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikram Rathore"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Employee Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="TR-001"
                    value={employeeCode}
                    onChange={(e) => setEmployeeCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="9820000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="trainer@musclerepair.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Shift Allocation
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftType)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="MORNING">Morning (6 AM - 2 PM)</option>
                    <option value="EVENING">Evening (2 PM - 10 PM)</option>
                    <option value="FULL_DAY">Full Day</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Base Monthly Salary (₹)
                  </label>
                  <input
                    type="number"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    PT Commission (%)
                  </label>
                  <input
                    type="number"
                    value={ptCommissionPercent}
                    onChange={(e) => setPtCommissionPercent(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Certifications
                  </label>
                  <input
                    type="text"
                    placeholder="CSCS, ACE, K11"
                    value={certifications}
                    onChange={(e) => setCertifications(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Specializations (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Hypertrophy, Powerlifting, Olympic Lifts"
                  value={specializations}
                  onChange={(e) => setSpecializations(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">Coach Notes</label>
                <textarea
                  rows={2}
                  placeholder="Special background, contest prep credentials..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
                  {saving ? "Saving..." : "Save Coach Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
