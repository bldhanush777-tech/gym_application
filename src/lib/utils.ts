import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, differenceInDays, addDays, isPast, isBefore } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string | Date | undefined, formatStr = "dd MMM yyyy"): string {
  if (!dateString) return "N/A";
  try {
    const d = typeof dateString === "string" ? parseISO(dateString) : dateString;
    return format(d, formatStr);
  } catch (err) {
    return String(dateString);
  }
}

export function getDaysRemaining(endDateStr: string): number {
  try {
    const now = new Date();
    // Normalize to midnight
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = parseISO(endDateStr);
    const endMidnight = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    return differenceInDays(endMidnight, today);
  } catch {
    return 0;
  }
}

export function calculateExpirationDate(startDateStr: string, durationDays: number): string {
  try {
    const start = parseISO(startDateStr);
    const end = addDays(start, durationDays);
    return end.toISOString().split("T")[0];
  } catch {
    const now = new Date();
    return addDays(now, durationDays).toISOString().split("T")[0];
  }
}

export function generateMemberId(index: number, year = 2026): string {
  const padded = String(index).padStart(4, "0");
  return `MR-${year}-${padded}`;
}

export function generateReceiptNumber(seq: number): string {
  const padded = String(seq).padStart(5, "0");
  return `REC-${2026}-${padded}`;
}

export function generateTicketNumber(seq: number): string {
  const padded = String(seq).padStart(4, "0");
  return `TICK-2026-${padded}`;
}

export function buildWhatsAppReminderUrl(phone: string, clientName: string, daysLeft: number, expiryDate: string, gymName = "Muscle Repair"): string {
  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const formattedPhone = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
  
  const text = encodeURIComponent(
    `⚡ *${gymName} Alert* ⚡\n\n` +
    `Hi ${clientName},\n` +
    `Your membership is expiring in *${daysLeft} days* (on ${expiryDate}).\n\n` +
    `Renew now to retain your workout streak and lock in your active member rate! Don't let your muscle repairs pause.\n\n` +
    `Reply to this message or visit the front desk to complete your Quick Renew.\n\n` +
    `Stay Powerful, \nTeam Muscle Repair`
  );
  return `https://wa.me/${formattedPhone}?text=${text}`;
}
