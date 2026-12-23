"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Hammer,
  ShieldCheck,
  Clock,
  IndianRupee,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  FileText,
  UserCheck,
  X,
  CreditCard,
  MinusCircle,
  PlusCircle,
} from "lucide-react";
import { LabourStaff, LabourRole, WageType, ShiftType } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  MagneticButton,
  HoldToConfirmButton,
  SkeletonHandoff,
} from "@/components/ui/MotionPrimitives";

export default function LabourStaffPage() {
  const [staffList, setStaffList] = useState<LabourStaff[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State for New/Edit Staff
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<LabourStaff | null>(null);
  const [name, setName] = useState("");
  const [staffCode, setStaffCode] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<LabourRole>("HOUSEKEEPING");
  const [shift, setShift] = useState<ShiftType>("MORNING");
  const [idProofType, setIdProofType] = useState<"AADHAAR" | "PAN" | "VOTER_ID">("AADHAAR");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [wageType, setWageType] = useState<WageType>("MONTHLY");
  const [baseWage, setBaseWage] = useState("16500");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Modal State for Salary Advance / Deduction Adjustment
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [selectedStaffForAdjustment, setSelectedStaffForAdjustment] = useState<LabourStaff | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<"ADVANCE" | "DEDUCTION">("ADVANCE");
  const [adjustmentAmount, setAdjustmentAmount] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/labour");
      if (res.ok) {
        const data = await res.json();
        setStaffList(data);
      }
    } catch (e) {
      console.error("Fetch staff failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleOpenCreate = () => {
    setEditingStaff(null);
    setName("");
    setStaffCode(`LB-${100 + staffList.length + 1}`);
    setPhone("9711000000");
    setRole("HOUSEKEEPING");
    setShift("MORNING");
    setIdProofType("AADHAAR");
    setIdProofNumber("XXXX-XXXX-4819");
    setWageType("MONTHLY");
    setBaseWage("16500");
    setNotes("");
    setIsStaffModalOpen(true);
  };

  const handleOpenEdit = (s: LabourStaff) => {
    setEditingStaff(s);
    setName(s.name);
    setStaffCode(s.staffCode);
    setPhone(s.phone);
    setRole(s.role);
    setShift(s.shift);
    setIdProofType(s.idProofType as any);
    setIdProofNumber(s.idProofNumber);
    setWageType(s.wageType);
    setBaseWage(String(s.baseWage));
    setNotes(s.notes || "");
    setIsStaffModalOpen(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        staffCode,
        phone,
        role,
        shift,
        idProofType,
        idProofNumber,
        wageType,
        baseWage: Number(baseWage) || 16000,
        notes,
      };

      if (editingStaff) {
        await fetch(`/api/labour/${editingStaff.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/labour", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setIsStaffModalOpen(false);
      await fetchStaff();
    } catch (e) {
      alert("Error saving staff details");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    try {
      await fetch(`/api/labour/${id}`, { method: "DELETE" });
      await fetchStaff();
    } catch {
      alert("Failed to delete staff member");
    }
  };

  const handleOpenAdjustment = (staff: LabourStaff, defaultType: "ADVANCE" | "DEDUCTION") => {
    setSelectedStaffForAdjustment(staff);
    setAdjustmentType(defaultType);
    setAdjustmentAmount("");
    setAdjustmentReason("");
    setIsAdjustmentModalOpen(true);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffForAdjustment || !adjustmentAmount || Number(adjustmentAmount) <= 0) return;

    setAdjusting(true);
    try {
      const res = await fetch(`/api/labour/${selectedStaffForAdjustment.id}/adjustments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: adjustmentType,
          amount: Number(adjustmentAmount),
          reason: adjustmentReason || "Monthly payroll adjustment",
        }),
      });

      if (!res.ok) throw new Error("Failed to record adjustment");
      setIsAdjustmentModalOpen(false);
      await fetchStaff();
    } catch (err: any) {
      alert(err.message || "Error logging adjustment");
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-heading text-white">
              Labour & Facility Staff Pillar
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-volt/10 text-volt border border-volt/20">
              {staffList.length} Personnel
            </span>
          </div>
          <p className="text-xs text-carbon-400 mt-1">
            Housekeeping, Maintenance, Security, and Front Desk wage configurations, salary advances, deductions, and net payable ledger.
          </p>
        </div>

        <MagneticButton
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register Staff</span>
        </MagneticButton>
      </div>

      {/* Staff Cards Grid with Skeleton Handoff */}
      <SkeletonHandoff
        isLoading={loading && staffList.length === 0}
        handoffKey="labour-grid"
        skeleton={
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {[1, 2].map((c) => (
              <div key={c} className="h-64 rounded-2xl bg-carbon-850 border border-hairline" />
            ))}
          </div>
        }
      >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {staffList.map((staff, idx) => {
          const totalAdvances = staff.advances.reduce((acc, a) => acc + a.amount, 0);
          const totalDeductions = staff.deductions.reduce((acc, d) => acc + d.amount, 0);

          // Calculate Month-End Net Payable
          // If Daily: assume 26 working days standard for display or base wage
          const grossPayable = staff.wageType === "DAILY" ? staff.baseWage * 26 : staff.baseWage;
          const netPayable = Math.max(0, grossPayable - totalAdvances - totalDeductions);

          const roleColors: Record<LabourRole, string> = {
            HOUSEKEEPING: "bg-blue-500/10 text-blue-400 border-blue-500/20",
            MAINTENANCE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
            SECURITY: "bg-purple-500/10 text-purple-400 border-purple-500/20",
            FRONT_DESK: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          };

          return (
            <motion.div
              key={staff.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="p-6 rounded-2xl bg-carbon-850 border border-hairline hover:border-hairline-bright transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between pb-4 border-b border-hairline">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-carbon-800 border border-hairline flex items-center justify-center font-bold text-white text-sm font-heading">
                      {staff.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-white font-heading">
                          {staff.name}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-carbon-800 text-carbon-300 border border-hairline">
                          {staff.staffCode}
                        </span>
                      </div>
                      <p className="text-xs text-carbon-400 font-mono">{staff.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(staff)}
                      className="p-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white"
                      title="Edit Staff Member"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <HoldToConfirmButton
                      onConfirm={() => handleDeleteStaff(staff.id)}
                      label="Hold Delete"
                      holdingLabel="Deleting..."
                      doneLabel="Deleted"
                      variant="danger"
                      icon={<Trash2 className="w-3 h-3" />}
                      className="!px-2.5 !py-1 !rounded-lg !text-[10px]"
                      title="Press and hold to delete staff record"
                    />
                  </div>
                </div>

                {/* Role & Verification Meta */}
                <div className="grid grid-cols-2 gap-3 my-4 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
                    <span className="text-[10px] text-carbon-500 uppercase block">
                      Department Role
                    </span>
                    <span
                      className={`font-semibold inline-block px-2 py-0.5 rounded text-[10px] uppercase mt-1 border ${
                        roleColors[staff.role]
                      }`}
                    >
                      {staff.role.replace("_", " ")}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-carbon-900 border border-hairline">
                    <span className="text-[10px] text-carbon-500 uppercase block">
                      Shift & ID Record
                    </span>
                    <div className="mt-1">
                      <p className="text-white font-medium">{staff.shift} Shift</p>
                      <p className="text-[10px] text-carbon-400">
                        {staff.idProofType}: {staff.idProofNumber}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Wage Configuration & Ledger Breakdown */}
                <div className="p-4 rounded-xl bg-carbon-900 border border-hairline mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-[10px] font-mono text-carbon-400 uppercase">
                        Wage Configuration ({staff.wageType})
                      </span>
                      <p className="text-sm font-bold font-mono text-white">
                        {formatCurrency(staff.baseWage)}
                        {staff.wageType === "DAILY" ? " / day" : " / month"}
                      </p>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleOpenAdjustment(staff, "ADVANCE")}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-status-expiring text-[11px] font-mono"
                      >
                        <PlusCircle className="w-3 h-3" /> Advance
                      </button>
                      <button
                        onClick={() => handleOpenAdjustment(staff, "DEDUCTION")}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-rose-400 text-[11px] font-mono"
                      >
                        <MinusCircle className="w-3 h-3" /> Deduction
                      </button>
                    </div>
                  </div>

                  {/* Advances and deductions list */}
                  {(staff.advances.length > 0 || staff.deductions.length > 0) && (
                    <div className="space-y-1.5 pt-2 border-t border-hairline text-[11px]">
                      {staff.advances.map((adv) => (
                        <div key={adv.id} className="flex justify-between text-status-expiring font-mono">
                          <span>
                            Advance: {adv.reason} ({formatDate(adv.date, "dd MMM")})
                          </span>
                          <span>- {formatCurrency(adv.amount)}</span>
                        </div>
                      ))}
                      {staff.deductions.map((ded) => (
                        <div key={ded.id} className="flex justify-between text-rose-400 font-mono">
                          <span>
                            Deduction: {ded.reason} ({formatDate(ded.date, "dd MMM")})
                          </span>
                          <span>- {formatCurrency(ded.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Automatic Month-End Net Payable Calculation */}
              <div className="pt-4 border-t border-hairline">
                <div className="p-3 rounded-xl bg-carbon-900/90 border border-hairline flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-carbon-400 uppercase">
                      Automatic Month-End Net Payable
                    </span>
                    <p className="text-[11px] text-carbon-400 font-mono">
                      Gross ({formatCurrency(grossPayable)}) - Advances ({formatCurrency(totalAdvances)}) - Deductions ({formatCurrency(totalDeductions)})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold font-mono text-status-active">
                      {formatCurrency(netPayable)}
                    </span>
                    <span className="block text-[10px] font-mono text-carbon-500">
                      Calculated Net
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      </SkeletonHandoff>

      {/* Modal for Registering / Editing Staff */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-hairline bg-carbon-900 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-heading">
                {editingStaff ? "Edit Staff Details" : "Register Facility & Labour Personnel"}
              </h3>
              <button
                onClick={() => setIsStaffModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Raju Yadav"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Staff Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="LB-101"
                    value={staffCode}
                    onChange={(e) => setStaffCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Department Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as LabourRole)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="HOUSEKEEPING">Housekeeping</option>
                    <option value="MAINTENANCE">Equipment Maintenance</option>
                    <option value="SECURITY">Security</option>
                    <option value="FRONT_DESK">Front Desk Support</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">Shift</label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftType)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="MORNING">Morning Shift</option>
                    <option value="EVENING">Evening Shift</option>
                    <option value="FULL_DAY">Full Day</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    ID Proof Type
                  </label>
                  <select
                    value={idProofType}
                    onChange={(e) => setIdProofType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="AADHAAR">Aadhaar Card</option>
                    <option value="PAN">PAN Card</option>
                    <option value="VOTER_ID">Voter ID</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    ID Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="XXXX-XXXX-4819"
                    value={idProofNumber}
                    onChange={(e) => setIdProofNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Wage Configuration
                  </label>
                  <select
                    value={wageType}
                    onChange={(e) => setWageType(e.target.value as WageType)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                  >
                    <option value="MONTHLY">Monthly Fixed Salary</option>
                    <option value="DAILY">Daily Wage Rate</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-carbon-400 mb-1">
                    Rate Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={baseWage}
                    onChange={(e) => setBaseWage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Designated zone or responsibilities..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt resize-none"
                />
              </div>

              <div className="pt-3 border-t border-hairline flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow"
                >
                  {saving ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Adding Advance / Deduction */}
      {isAdjustmentModalOpen && selectedStaffForAdjustment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-hairline bg-carbon-900 flex items-center justify-between">
              <h3 className="text-xs font-bold text-white font-heading">
                Log {adjustmentType === "ADVANCE" ? "Salary Advance" : "Salary Deduction"}
              </h3>
              <button
                onClick={() => setIsAdjustmentModalOpen(false)}
                className="p-1 text-carbon-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="p-5 space-y-3">
              <p className="text-xs text-carbon-300">
                Staff: <span className="text-white font-semibold">{selectedStaffForAdjustment.name}</span> ({selectedStaffForAdjustment.staffCode})
              </p>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjustmentType}
                  onChange={(e) => setAdjustmentType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                >
                  <option value="ADVANCE">Advance Payout (Subtracted at month end)</option>
                  <option value="DEDUCTION">Penalty / Uniform / Fee Deduction</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1500"
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none focus:border-volt"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1">
                  Reason / Purpose *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Medical emergency, Uniform fee..."
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
                />
              </div>

              <div className="pt-3 border-t border-hairline flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustmentModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs"
                >
                  {adjusting ? "Logging..." : "Apply Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
