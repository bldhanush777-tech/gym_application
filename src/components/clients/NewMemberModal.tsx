"use client";

import React, { useState, useEffect } from "react";
import { X, UserPlus, AlertCircle } from "lucide-react";
import { PackageTier, Trainer, PaymentMethod, ClientMember } from "@/types";
import { calculateExpirationDate, formatCurrency, formatDate } from "@/lib/utils";
import { ProgressActionButton, ActionButtonState } from "@/components/ui/MotionPrimitives";

interface NewMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: PackageTier[];
  trainers: Trainer[];
  onSuccess: (newClient: ClientMember) => void;
}

export const NewMemberModal: React.FC<NewMemberModalProps> = ({
  isOpen,
  onClose,
  packages,
  trainers,
  onSuccess,
}) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">("MALE");
  const [age, setAge] = useState("26");
  const [selectedPkgId, setSelectedPkgId] = useState<string>(packages[0]?.id || "");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [assignedTrainerId, setAssignedTrainerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [amountPaid, setAmountPaid] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [emergencyRelation, setEmergencyRelation] = useState("Family");
  const [submitState, setSubmitState] = useState<ActionButtonState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSubmitState("idle");
      if (!selectedPkgId && packages.length > 0) {
        setSelectedPkgId(packages[0].id);
      }
    }
  }, [isOpen, packages, selectedPkgId]);

  if (!isOpen) return null;

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const pkgPrice = selectedPkg?.price ?? 2500;
  const pkgDuration = selectedPkg?.durationDays ?? 30;
  const currentPaid = amountPaid !== "" ? Number(amountPaid) : pkgPrice;
  const calculatedEnd = calculateExpirationDate(startDate, pkgDuration);
  const trainer = trainers.find((t) => t.id === assignedTrainerId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, "");

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter the member's full name (at least 2 characters).");
      return;
    }
    if (digitsOnly.length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!Number.isFinite(currentPaid) || currentPaid < 0) {
      setErrorMsg("Paid amount cannot be negative.");
      return;
    }
    if (!selectedPkg) {
      setErrorMsg("No active membership package is selected.");
      return;
    }

    setSubmitState("loading");
    try {
      const payload = {
        name: trimmedName,
        phone: phone.trim(),
        email: email.trim(),
        gender,
        age: Math.max(12, Math.min(100, Number(age) || 25)),
        emergencyContact: {
          name: emergencyName.trim(),
          phone: emergencyPhone.trim(),
          relation: emergencyRelation.trim(),
        },
        packageId: selectedPkg.id,
        packageName: selectedPkg.name,
        durationDays: selectedPkg.durationDays,
        startDate,
        endDate: calculatedEnd,
        assignedTrainerId: trainer?.id,
        assignedTrainerName: trainer?.name,
        totalPackagePrice: pkgPrice,
        totalAmountPaid: currentPaid,
        payments: [
          {
            amount: currentPaid,
            method: paymentMethod,
            notes: "Initial enrollment",
          },
        ],
      };

      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to enroll member");
      }

      setSubmitState("success");
      setName("");
      setPhone("");
      setEmail("");
      setAmountPaid("");
      setEmergencyName("");
      setEmergencyPhone("");
      onSuccess(data);
      setTimeout(() => {
        onClose();
      }, 650);
    } catch (err: any) {
      setSubmitState("error");
      setErrorMsg(err.message || "Enrollment error");
      setTimeout(() => setSubmitState("idle"), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col justify-between">
        {/* Header */}
        <div className="p-5 border-b border-hairline bg-carbon-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-volt/10 text-volt border border-volt/30">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-heading">
                Enroll New Gym Member
              </h3>
              <p className="text-xs text-carbon-400 font-mono">
                Auto-generates MR-2026-XXXX ID &amp; sets end date
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-carbon-400 hover:text-white hover:bg-carbon-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Mobile Number (10 digits) *
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. 9820499112"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white font-mono outline-none focus:border-volt"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                placeholder="client@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as "MALE" | "FEMALE" | "OTHER")}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Age
              </label>
              <input
                type="number"
                min={12}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white font-mono outline-none focus:border-volt"
              />
            </div>
          </div>

          {/* Membership Tier & Dates */}
          <div className="p-4 rounded-xl bg-carbon-900 border border-hairline space-y-3">
            <h4 className="text-xs font-semibold text-volt uppercase font-mono tracking-wider">
              Package &amp; Duration Assignment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                  Select Package Tier
                </label>
                <select
                  value={selectedPkgId}
                  onChange={(e) => {
                    setSelectedPkgId(e.target.value);
                    setAmountPaid("");
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-800 border border-hairline text-sm text-white outline-none focus:border-volt"
                >
                  {packages.length === 0 ? (
                    <option value="">No packages available</option>
                  ) : (
                    packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.durationDays}d) - {formatCurrency(pkg.price)}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-800 border border-hairline text-sm text-white font-mono outline-none focus:border-volt"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-hairline">
              <span className="text-carbon-400">
                Calculated Expiration Date ({pkgDuration} Days):
              </span>
              <span className="text-volt font-bold">{formatDate(calculatedEnd)}</span>
            </div>
          </div>

          {/* Trainer assignment & payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                Assigned Personal Trainer
              </label>
              <select
                value={assignedTrainerId}
                onChange={(e) => setAssignedTrainerId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
              >
                <option value="">General Gym Floor (No PT)</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shift})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                  Payment Mode
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
                >
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="BANK_TRANSFER">Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-carbon-400 mb-1 uppercase tracking-wider">
                  Paid Amount
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder={String(pkgPrice)}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white font-mono outline-none focus:border-volt"
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[10px] font-mono text-carbon-400 mb-1 uppercase">
                Emergency Name
              </label>
              <input
                type="text"
                placeholder="Parent / Spouse"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-hairline text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-carbon-400 mb-1 uppercase">
                Emergency Phone
              </label>
              <input
                type="tel"
                placeholder="9820000000"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-hairline text-xs text-white font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-carbon-400 mb-1 uppercase">
                Relation
              </label>
              <input
                type="text"
                placeholder="Brother / Mother"
                value={emergencyRelation}
                onChange={(e) => setEmergencyRelation(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-hairline text-xs text-white outline-none"
              />
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-300 hover:text-white text-xs"
            >
              Cancel
            </button>
            <ProgressActionButton
              type="submit"
              status={submitState}
              disabled={packages.length === 0}
              idleLabel="Enroll Member & Issue ID"
              loadingLabel="Issuing Member ID..."
              successLabel="Enrolled!"
              errorLabel="Check Fields"
              idleIcon={<UserPlus className="w-4 h-4" />}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
