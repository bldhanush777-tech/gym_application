"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { ClientMember, PackageTier, PaymentMethod } from "@/types";
import {
  formatDate,
  formatCurrency,
  calculateExpirationDate,
} from "@/lib/utils";
import { ProgressActionButton, ActionButtonState } from "@/components/ui/MotionPrimitives";

interface QuickRenewModalProps {
  client: ClientMember | null;
  packages: PackageTier[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedClient: ClientMember) => void;
}

export const QuickRenewModal: React.FC<QuickRenewModalProps> = ({
  client,
  packages,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    client?.packageId || packages[0]?.id || "pkg-1"
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [amountPaid, setAmountPaid] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [submitState, setSubmitState] = useState<ActionButtonState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && client) {
      setSelectedPkgId(client.packageId || packages[0]?.id || "");
      setAmountPaid("");
      setNotes("");
      setErrorMsg(null);
      setSubmitState("idle");
    }
  }, [isOpen, client, packages]);

  if (!isOpen || !client) return null;

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const pkgPrice = selectedPkg?.price ?? 0;
  const pkgDuration = selectedPkg?.durationDays ?? 30;
  const currentPaid = amountPaid !== "" ? Number(amountPaid) : pkgPrice;
  const pendingBalance = Math.max(0, pkgPrice - (Number.isFinite(currentPaid) ? currentPaid : 0));

  const today = new Date().toISOString().split("T")[0];
  const isStillActive = client.endDate >= today && client.status !== "EXPIRED";
  const baseDate = isStillActive ? client.endDate : today;
  const chainedNewEndDate = calculateExpirationDate(baseDate, pkgDuration);

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedPkg) {
      setErrorMsg("Please select a valid package tier.");
      return;
    }
    if (!Number.isFinite(currentPaid) || currentPaid < 0) {
      setErrorMsg("Payment amount cannot be negative.");
      return;
    }

    setSubmitState("loading");
    try {
      const res = await fetch(`/api/clients/${client.id}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          paymentMethod,
          amountPaid: currentPaid,
          notes: notes || `Quick Renew chained for ${selectedPkg.name}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to renew membership");
      }

      setSubmitState("success");
      onSuccess(data);
      setTimeout(() => {
        onClose();
      }, 650);
    } catch (err: any) {
      setSubmitState("error");
      setErrorMsg(err.message || "Error renewing membership");
      setTimeout(() => setSubmitState("idle"), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-hairline bg-carbon-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-volt/10 text-volt border border-volt/30">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-heading">
                Seamless Quick Renew
              </h3>
              <p className="text-xs text-carbon-400 font-mono">
                {client.name} • {client.memberId}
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

        {/* Chaining Explanation Banner */}
        <div className="p-4 mx-5 mt-5 rounded-xl bg-volt/5 border border-volt/20">
          <div className="flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-carbon-400 block text-[10px] uppercase">Current Expiry</span>
              <span className="text-white font-bold">{formatDate(client.endDate)}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-volt" />
            <div>
              <span className="text-volt block text-[10px] uppercase">Chained New Expiry</span>
              <span className="text-volt font-bold">{formatDate(chainedNewEndDate)}</span>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-carbon-400">
            {isStillActive
              ? "⚡ Zero Day Loss Guarantee: New duration starts directly after your current expiration date."
              : "Subscription was expired. New cycle begins immediately from today."}
          </p>
        </div>

        {/* Renewal Form */}
        <form onSubmit={handleRenewSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
              Select Renewal Package Tier
            </label>
            <select
              value={selectedPkgId}
              onChange={(e) => {
                setSelectedPkgId(e.target.value);
                setAmountPaid("");
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} ({pkg.durationDays} Days) - {formatCurrency(pkg.price)}
                  {pkg.ptIncluded ? " [PT Included]" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm text-white outline-none focus:border-volt"
              >
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="CASH">Cash</option>
                <option value="CARD">Debit / Credit Card</option>
                <option value="BANK_TRANSFER">Bank IMPS / NEFT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
                Amount Paid Today
              </label>
              <input
                type="number"
                min={0}
                placeholder={String(pkgPrice)}
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-sm font-mono text-white outline-none focus:border-volt"
              />
            </div>
          </div>

          {pendingBalance > 0 && (
            <div className="p-3 rounded-lg bg-status-expiring/10 border border-status-expiring/30 flex items-center justify-between text-xs">
              <span className="text-status-expiring font-mono">Partial payment noted:</span>
              <span className="font-mono font-bold text-status-expiring">
                ₹{pendingBalance} Pending Balance
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-carbon-400 mb-1.5 uppercase tracking-wider">
              Notes / Receipt Remarks
            </label>
            <input
              type="text"
              placeholder="e.g. Paid via UPI QR front desk..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-hairline text-xs text-white outline-none focus:border-volt"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-carbon-800 hover:bg-carbon-700 text-xs font-medium text-carbon-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <ProgressActionButton
              type="submit"
              status={submitState}
              disabled={!selectedPkg}
              idleLabel="Confirm & Chain Renew"
              loadingLabel="Chaining Dates..."
              successLabel="Renewed!"
              errorLabel="Failed"
              idleIcon={<CheckCircle2 className="w-4 h-4" />}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
