"use client";

import React, { useState } from "react";
import {
  X,
  Phone,
  Mail,
  Calendar,
  Clock,
  Dumbbell,
  AlertTriangle,
  CheckCircle,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Printer,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { ClientMember, UserRole, PaymentMethod } from "@/types";
import {
  formatDate,
  formatCurrency,
  getDaysRemaining,
  buildWhatsAppReminderUrl,
} from "@/lib/utils";
import { ToggleSquash } from "@/components/ui/MotionPrimitives";

interface ClientDetailDrawerProps {
  client: ClientMember | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
  role: UserRole;
  onOpenQuickRenew: (client: ClientMember) => void;
  onOpenReceipt: (client: ClientMember, receiptIndex?: number) => void;
}

export const ClientDetailDrawer: React.FC<ClientDetailDrawerProps> = ({
  client,
  isOpen,
  onClose,
  onRefresh,
  role,
  onOpenQuickRenew,
  onOpenReceipt,
}) => {
  const [isFreezing, setIsFreezing] = useState(false);
  const [freezeReason, setFreezeReason] = useState("");
  const [showFreezeInput, setShowFreezeInput] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!isOpen || !client) return null;

  const daysLeft = getDaysRemaining(client.endDate);
  const waUrl = buildWhatsAppReminderUrl(
    client.phone,
    client.name,
    daysLeft,
    formatDate(client.endDate)
  );

  const handleToggleFreeze = async () => {
    setActionLoading(true);
    setActionError(null);
    try {
      const action = client.status === "FROZEN" ? "UNFREEZE" : "FREEZE";
      const res = await fetch(`/api/clients/${client.id}/freeze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reason: freezeReason || "Client requested temporary pause",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Error updating freeze status");
      }
      setShowFreezeInput(false);
      setFreezeReason("");
      onRefresh();
    } catch (e: any) {
      setActionError(e.message || "Error updating freeze status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSettlePayment = async () => {
    const amt = Number(paymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setActionError("Enter a positive settlement amount.");
      return;
    }
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/clients/${client.id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          method: paymentMethod,
          notes: "Balance settlement",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Error recording payment");
      }
      setShowAddPayment(false);
      setPaymentAmount("");
      onRefresh();
    } catch (e: any) {
      setActionError(e.message || "Error recording payment");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendReminder = async () => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/reminders/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: client.id, channel: "WHATSAPP" }),
      });
      if (res.ok) {
        // Open WhatsApp web link in new tab
        window.open(waUrl, "_blank");
        onRefresh();
      }
    } catch (e) {
      window.open(waUrl, "_blank");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-2xl h-full bg-carbon-850 border-l border-hairline shadow-2xl flex flex-col justify-between overflow-y-auto">
        {/* Drawer Header */}
        <div>
          <div className="p-6 border-b border-hairline bg-carbon-900/60 sticky top-0 z-10 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-carbon-800 border border-hairline-bright flex items-center justify-center font-bold text-volt text-base font-heading">
                {client.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white font-heading">{client.name}</h2>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                      client.status === "ACTIVE"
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
                </div>
                <p className="text-xs font-mono text-carbon-400">ID: {client.memberId}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

            {/* Quick Actions Action Bar */}
          <div className="p-6 border-b border-hairline bg-carbon-850 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => onOpenQuickRenew(client)}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-volt/10 hover:bg-volt/20 border border-volt/30 text-volt font-medium text-xs transition-colors"
            >
              <RefreshCw className="w-4 h-4 mb-1" />
              <span>Quick Renew</span>
            </button>

            <button
              onClick={handleSendReminder}
              disabled={actionLoading}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#25D366] font-medium text-xs transition-colors"
            >
              <MessageSquare className="w-4 h-4 mb-1" />
              <span>WhatsApp Alert</span>
            </button>

            <button
              onClick={() => setShowFreezeInput(!showFreezeInput)}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-medium text-xs transition-colors"
            >
              {client.status === "FROZEN" ? (
                <>
                  <PlayCircle className="w-4 h-4 mb-1 text-emerald-400" />
                  <span>Resume Pass</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4 mb-1" />
                  <span>Freeze Pass</span>
                </>
              )}
            </button>

            <button
              onClick={() => onOpenReceipt(client)}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-hairline text-carbon-200 font-medium text-xs transition-colors"
            >
              <Printer className="w-4 h-4 mb-1" />
              <span>Print Receipt</span>
            </button>
          </div>

          {/* Expandable Freeze Input */}
          {showFreezeInput && (
            <div className="mx-6 my-4 p-4 rounded-xl bg-carbon-900 border border-cyan-500/30 animate-in fade-in">
              <h4 className="text-xs font-semibold text-cyan-400 mb-2 font-heading">
                {client.status === "FROZEN"
                  ? "Resume and extend expiration date forward"
                  : "Pause membership (shifts end date forward by paused days)"}
              </h4>
              {client.status !== "FROZEN" && (
                <input
                  type="text"
                  placeholder="Reason for freeze (e.g., travel, medical rest)..."
                  value={freezeReason}
                  onChange={(e) => setFreezeReason(e.target.value)}
                  className="w-full mb-3 px-3 py-2 rounded-lg bg-carbon-800 border border-hairline text-xs text-white placeholder-carbon-500 outline-none focus:border-cyan-400"
                />
              )}
              {/* Freeze Toggle Squash Switch */}
              <div className="mb-3 pb-3 border-b border-hairline flex items-center justify-between">
                <ToggleSquash
                  checked={client.status === "FROZEN"}
                  onChange={() => {
                    if (client.status === "FROZEN") {
                      handleToggleFreeze();
                    }
                  }}
                  disabled={actionLoading}
                  accent="cyan"
                  size="sm"
                  label={client.status === "FROZEN" ? "Membership Paused (Tap to Resume)" : "Active Pass (Freeze Pending Confirmation)"}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleToggleFreeze}
                  disabled={actionLoading}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-carbon-950 font-semibold text-xs transition-colors"
                >
                  {client.status === "FROZEN" ? "Confirm Unfreeze" : "Confirm Freeze"}
                </button>
                <button
                  onClick={() => setShowFreezeInput(false)}
                  className="px-3 py-1.5 rounded-lg bg-carbon-800 text-carbon-400 text-xs hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {actionError && (
            <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-2">
              <span>{actionError}</span>
              <button onClick={() => setActionError(null)} className="text-rose-200 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Core Profile Details */}
          <div className="p-6 space-y-6">
            {/* Membership Tier & Status Banner */}
            <div className="p-4 rounded-xl bg-carbon-900/80 border border-hairline">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-carbon-400">
                  Current Subscription
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    daysLeft <= 0
                      ? "text-rose-400"
                      : daysLeft <= 7
                      ? "text-status-expiring"
                      : "text-status-active"
                  }`}
                >
                  {daysLeft <= 0
                    ? `Expired ${Math.abs(daysLeft)} days ago`
                    : `${daysLeft} days remaining`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white font-heading">
                    {client.packageName}
                  </h3>
                  <p className="text-xs text-carbon-400">
                    {client.durationDays} Days Pass • Joined {formatDate(client.joinDate)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-carbon-400">Valid Until</p>
                  <p className="text-sm font-bold font-mono text-white">
                    {formatDate(client.endDate)}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial Ledger & Pending Balance */}
            <div className="p-4 rounded-xl bg-carbon-900/80 border border-hairline">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-carbon-400">
                  Payment Status
                </span>
                {client.pendingBalance > 0 && (
                  <button
                    onClick={() => setShowAddPayment(!showAddPayment)}
                    className="text-xs font-mono text-volt hover:underline flex items-center gap-1"
                  >
                    + Record Balance Payment
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-carbon-800/60 border border-hairline">
                  <span className="text-[10px] font-mono text-carbon-400 uppercase">
                    Package Total
                  </span>
                  <p className="text-sm font-bold font-mono text-white">
                    {formatCurrency(client.totalPackagePrice)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-carbon-800/60 border border-hairline">
                  <span className="text-[10px] font-mono text-carbon-400 uppercase">Paid To Date</span>
                  <p className="text-sm font-bold font-mono text-status-active">
                    {formatCurrency(client.totalAmountPaid)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-carbon-800/60 border border-hairline">
                  <span className="text-[10px] font-mono text-carbon-400 uppercase">
                    Pending Balance
                  </span>
                  <p
                    className={`text-sm font-bold font-mono ${
                      client.pendingBalance > 0 ? "text-status-expiring" : "text-carbon-400"
                    }`}
                  >
                    {formatCurrency(client.pendingBalance)}
                  </p>
                </div>
              </div>

              {/* Settlement Sub-Form */}
              {showAddPayment && (
                <div className="mt-4 p-3 rounded-lg bg-carbon-850 border border-volt/30">
                  <p className="text-xs text-volt font-medium mb-2">Record Settlement Payment</p>
                  {/* Freeze Toggle Squash Switch */}
              <div className="mb-3 pb-3 border-b border-hairline flex items-center justify-between">
                <ToggleSquash
                  checked={client.status === "FROZEN"}
                  onChange={() => {
                    if (client.status === "FROZEN") {
                      handleToggleFreeze();
                    }
                  }}
                  disabled={actionLoading}
                  accent="cyan"
                  size="sm"
                  label={client.status === "FROZEN" ? "Membership Paused (Tap to Resume)" : "Active Pass (Freeze Pending Confirmation)"}
                />
              </div>

              <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder={`Amount (Max: ₹${client.pendingBalance})`}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="w-1/2 px-3 py-1.5 rounded-lg bg-carbon-900 border border-hairline text-xs text-white outline-none"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="px-3 py-1.5 rounded-lg bg-carbon-900 border border-hairline text-xs text-white outline-none"
                    >
                      <option value="UPI">UPI</option>
                      <option value="CASH">Cash</option>
                      <option value="CARD">Card</option>
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                    </select>
                    <button
                      onClick={handleSettlePayment}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Contact & Personal Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-carbon-900/80 border border-hairline">
                <span className="text-[10px] font-mono uppercase tracking-wider text-carbon-400">
                  Contact Coordinates
                </span>
                <div className="mt-2 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-white">
                    <Phone className="w-3.5 h-3.5 text-volt" />
                    <span>{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-carbon-300">
                    <Mail className="w-3.5 h-3.5 text-carbon-400" />
                    <span>{client.email || "No email logged"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-carbon-300">
                    <span className="text-carbon-400">Gender / Age:</span>
                    <span>
                      {client.gender} • {client.age || 25} yrs
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-carbon-900/80 border border-hairline">
                <span className="text-[10px] font-mono uppercase tracking-wider text-carbon-400">
                  Emergency Contact
                </span>
                <div className="mt-2 space-y-1 text-xs">
                  <p className="font-semibold text-white">
                    {client.emergencyContact.name || "None listed"}
                  </p>
                  <p className="text-carbon-400 font-mono">
                    {client.emergencyContact.phone || "N/A"}
                  </p>
                  <p className="text-carbon-500 text-[11px]">
                    Relation: {client.emergencyContact.relation || "Family"}
                  </p>
                </div>
              </div>
            </div>

            {/* Assigned Trainer */}
            <div className="p-4 rounded-xl bg-carbon-900/80 border border-hairline flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-carbon-800 text-volt">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-carbon-400 uppercase tracking-wider">
                    Assigned Coach / Personal Trainer
                  </span>
                  <p className="text-sm font-bold text-white">
                    {client.assignedTrainerName || "General Floor Guidance"}
                  </p>
                </div>
              </div>
              {client.assignedTrainerId && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-volt/10 text-volt border border-volt/20">
                  PT Active
                </span>
              )}
            </div>

            {/* Renewal History Timeline */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-carbon-400 mb-3 font-semibold">
                Complete Renewal History ({client.renewalHistory.length})
              </h4>
              {client.renewalHistory.length === 0 ? (
                <p className="text-xs text-carbon-500 italic p-3 rounded-lg bg-carbon-900 border border-hairline">
                  First enrollment cycle. No previous renewals on file.
                </p>
              ) : (
                <div className="space-y-2">
                  {client.renewalHistory.map((ren, idx) => (
                    <div
                      key={ren.id || idx}
                      className="p-3 rounded-lg bg-carbon-900 border border-hairline flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-white">{ren.packageName}</p>
                        <p className="text-[11px] text-carbon-400 font-mono">
                          Chained from {formatDate(ren.previousEndDate)} → {formatDate(ren.newEndDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-status-active">
                          {formatCurrency(ren.amount)}
                        </p>
                        <span className="text-[10px] font-mono text-carbon-500">
                          {ren.receiptNo}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-6 border-t border-hairline bg-carbon-900/60 sticky bottom-0 z-10 backdrop-blur-md flex items-center justify-between">
          <span className="text-xs text-carbon-500 font-mono">
            Created: {formatDate(client.createdAt)}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-xs font-medium text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
