"use client";

import React from "react";
import { X, Printer, CheckCircle, ShieldCheck } from "lucide-react";
import { ClientMember } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface PrintableReceiptModalProps {
  client: ClientMember | null;
  isOpen: boolean;
  onClose: () => void;
  receiptIndex?: number;
}

export const PrintableReceiptModal: React.FC<PrintableReceiptModalProps> = ({
  client,
  isOpen,
  onClose,
  receiptIndex = 0,
}) => {
  if (!isOpen || !client) return null;

  const payment = client.payments[receiptIndex] || client.payments[0] || {
    id: "pay-default",
    amount: client.totalAmountPaid,
    method: "UPI",
    date: client.startDate,
    receiptNo: "REC-2026-00101",
    notes: "Membership Fee",
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-carbon-850 border border-hairline-bright rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between">
        {/* Modal Controls */}
        <div className="p-4 border-b border-hairline bg-carbon-900/60 flex items-center justify-between print:hidden">
          <span className="text-xs font-mono uppercase text-carbon-400 font-semibold">
            Digital Receipt Slip
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-carbon-400 hover:text-white hover:bg-carbon-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper Container */}
        <div id="printable-receipt" className="p-8 bg-carbon-900 text-white font-sans">
          {/* Gym Header */}
          <div className="border-b border-dashed border-carbon-700 pb-5 mb-5 text-center">
            <div className="inline-block px-3 py-1 rounded bg-volt text-carbon-950 font-black text-sm tracking-wider uppercase mb-2">
              MUSCLE REPAIR
            </div>
            <h2 className="text-lg font-bold font-heading text-white">
              Muscle Repair Athletic Facility
            </h2>
            <p className="text-[11px] text-carbon-400 font-mono">
              Plot 42, Sector 4, High Performance District • +91 98200 12345
            </p>
            <p className="text-[10px] text-carbon-500 font-mono mt-0.5">
              GSTIN: 27AABCM9812K1Z9 • Reg No: MR-IND-2026
            </p>
          </div>

          {/* Receipt Meta */}
          <div className="flex items-center justify-between text-xs font-mono mb-4 border-b border-hairline pb-3">
            <div>
              <span className="text-carbon-400 block text-[10px]">RECEIPT NO</span>
              <span className="text-volt font-bold text-sm">{payment.receiptNo}</span>
            </div>
            <div className="text-right">
              <span className="text-carbon-400 block text-[10px]">TRANSACTION DATE</span>
              <span className="text-white font-medium">{formatDate(payment.date)}</span>
            </div>
          </div>

          {/* Member Info */}
          <div className="bg-carbon-850 p-4 rounded-xl border border-hairline mb-5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-carbon-400">Member Name:</span>
              <span className="font-bold text-white">{client.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-carbon-400">Member ID:</span>
              <span className="font-mono text-volt">{client.memberId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-carbon-400">Phone:</span>
              <span className="font-mono text-carbon-200">{client.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-carbon-400">Membership Pass:</span>
              <span className="font-medium text-white">{client.packageName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-carbon-400">Validity Period:</span>
              <span className="font-mono text-carbon-200">
                {formatDate(client.startDate)} → {formatDate(client.endDate)}
              </span>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="border border-hairline rounded-xl overflow-hidden mb-5">
            <div className="bg-carbon-800 px-4 py-2 flex justify-between text-[11px] font-mono text-carbon-400 uppercase">
              <span>Item / Description</span>
              <span>Amount (INR)</span>
            </div>
            <div className="p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>{client.packageName} ({client.durationDays} Days Pass)</span>
                <span className="font-mono">{formatCurrency(client.totalPackagePrice)}</span>
              </div>
              {payment.notes && (
                <p className="text-[11px] text-carbon-500 italic">Notes: {payment.notes}</p>
              )}
              <div className="border-t border-dashed border-carbon-700 pt-2 flex justify-between font-bold text-sm">
                <span className="text-volt">Amount Paid ({payment.method})</span>
                <span className="font-mono text-status-active">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
              {client.pendingBalance > 0 && (
                <div className="flex justify-between text-xs font-mono text-status-expiring">
                  <span>Remaining Pending Balance</span>
                  <span>{formatCurrency(client.pendingBalance)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Security & Verification Footer */}
          <div className="text-center pt-3 border-t border-hairline text-[10px] text-carbon-400 space-y-1">
            <p>This is a computer-generated digital receipt. Non-transferable.</p>
            <p className="font-mono text-carbon-500">
              Auth Token: SHA-256/{payment.id.slice(-8)} • Verified by Receptionist
            </p>
          </div>
        </div>

        {/* Modal Close Button (Screen Only) */}
        <div className="p-4 border-t border-hairline bg-carbon-900/60 flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-carbon-800 text-carbon-300 hover:text-white text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
