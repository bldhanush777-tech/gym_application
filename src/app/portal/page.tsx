"use client";

import React, { useEffect, useState } from "react";
import {
  Dumbbell,
  Calendar,
  CreditCard,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
  UserCheck,
} from "lucide-react";
import { ClientMember, PackageTier, UserSession } from "@/types";
import { formatCurrency, formatDate, getDaysRemaining } from "@/lib/utils";
import { useApp } from "@/context/AppContext";
import { SkeletonHandoff, MagneticButton } from "@/components/ui/MotionPrimitives";

interface PortalData {
  user: UserSession;
  membership: ClientMember | null;
  packages: PackageTier[];
}

export default function MemberPortalPage() {
  const { openReceipt } = useApp();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadPortal = async () => {
      try {
        const res = await fetch("/api/portal", { cache: "no-store" });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Unable to load member portal");
        }
        setData(await res.json());
      } catch (e: any) {
        setErrorMsg(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadPortal();
  }, []);

  const membership = data?.membership;
  const daysLeft = membership ? getDaysRemaining(membership.endDate) : 0;

  return (
    <SkeletonHandoff
      isLoading={loading}
      handoffKey="portal-loaded"
      skeleton={
        <div className="space-y-4 animate-pulse">
          <div className="h-10 w-64 bg-carbon-800 rounded-xl" />
          <div className="h-44 bg-carbon-850 rounded-2xl border border-hairline" />
        </div>
      }
    >
    {errorMsg ? (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{errorMsg}</span>
      </div>
    ) : (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-heading text-white">
          Welcome, {data?.user.name}
        </h1>
        <p className="text-xs text-carbon-400 mt-1">
          View your active gym membership status, payment receipts, and available packages.
        </p>
      </div>

      {membership ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Pass Card */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-carbon-850 border border-hairline-bright space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-volt/15 border border-volt/40 text-volt flex items-center justify-center font-bold font-heading">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-carbon-400 block">
                    {membership.memberId}
                  </span>
                  <h2 className="text-lg font-bold text-white font-heading">
                    {membership.packageName}
                  </h2>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                  membership.status === "ACTIVE"
                    ? "bg-status-active/20 text-status-active border border-status-active/30"
                    : membership.status === "EXPIRING_SOON"
                    ? "bg-status-expiring/20 text-status-expiring border border-status-expiring/30"
                    : "bg-status-expired/20 text-status-expired border border-status-expired/30"
                }`}
              >
                {membership.status.replace("_", " ")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-carbon-900 border border-hairline">
                <span className="text-carbon-400 text-[10px] uppercase block mb-1">
                  Valid Until
                </span>
                <span className="text-base font-bold text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-volt" />
                  {formatDate(membership.endDate)}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-carbon-900 border border-hairline">
                <span className="text-carbon-400 text-[10px] uppercase block mb-1">
                  Days Remaining
                </span>
                <span className="text-base font-bold text-volt flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {daysLeft <= 0 ? "Expired" : `${daysLeft} Days`}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-carbon-900 border border-hairline">
                <span className="text-carbon-400 text-[10px] uppercase block mb-1">
                  Assigned Coach
                </span>
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4 text-emerald-400" />
                  {membership.assignedTrainerName || "General Floor"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs font-mono text-carbon-400">
                Pending Balance:{" "}
                <span className="text-white font-bold">
                  {formatCurrency(membership.pendingBalance)}
                </span>
              </div>
              <MagneticButton
                onClick={() => openReceipt(membership)}
                className="px-4 py-2 rounded-xl bg-volt hover:bg-volt-hover text-carbon-950 font-bold text-xs shadow-volt-glow"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Latest Receipt</span>
              </MagneticButton>
            </div>
          </div>

          {/* Payment History */}
          <div className="p-6 rounded-2xl bg-carbon-850 border border-hairline space-y-4">
            <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-volt" />
              <span>Payment Ledger</span>
            </h3>
            <div className="space-y-2.5">
              {(membership.payments || []).map((pay, i) => (
                <div
                  key={pay.id || i}
                  className="p-3 rounded-xl bg-carbon-900 border border-hairline flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-white">{pay.receiptNo}</p>
                    <p className="text-[11px] text-carbon-400">
                      {formatDate(pay.date)} • {pay.method}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-status-active">
                    {formatCurrency(pay.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-carbon-850 border border-hairline text-center max-w-xl">
          <div className="w-12 h-12 rounded-xl bg-volt/10 border border-volt/30 text-volt flex items-center justify-center mx-auto mb-3">
            <Dumbbell className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-heading">
            No Active Gym Pass Linked Yet
          </h3>
          <p className="text-xs text-carbon-400 mt-1 leading-relaxed">
            Your account ({data?.user.email}) is verified! Visit the Muscle Repair front desk with your registered email or phone number to activate a membership pass below.
          </p>
        </div>
      )}

      {/* Available Packages */}
      <div>
        <h3 className="text-base font-bold font-heading text-white mb-4">
          Available Membership Packages
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(data?.packages || []).map((pkg) => (
            <div
              key={pkg.id}
              className="p-5 rounded-2xl bg-carbon-850 border border-hairline flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase text-carbon-400">
                    {pkg.durationDays} Days
                  </span>
                  {pkg.ptIncluded && (
                    <span className="px-2 py-0.5 rounded bg-volt/10 text-volt border border-volt/30 text-[9px] font-mono font-bold">
                      PT Included
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-white text-base font-heading">{pkg.name}</h4>
                <div className="text-2xl font-black font-mono text-volt my-2">
                  {formatCurrency(pkg.price)}
                </div>
                <p className="text-xs text-carbon-400 mb-3">{pkg.description}</p>
              </div>
              <div className="space-y-1.5 border-t border-hairline pt-3">
                {pkg.features.map((f, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-carbon-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-volt shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    )}
    </SkeletonHandoff>
  );
}
