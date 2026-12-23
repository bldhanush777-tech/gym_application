export type UserRole = "ADMIN" | "RECEPTIONIST" | "CUSTOMER";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  linkedClientId?: string;
  avatar?: string;
}

export type MembershipStatus = "ACTIVE" | "EXPIRING_SOON" | "EXPIRED" | "FROZEN";

export type PaymentMethod = "UPI" | "CASH" | "CARD" | "BANK_TRANSFER";

export type PaymentStatus = "PAID" | "PARTIAL" | "PENDING";

export type ShiftType = "MORNING" | "EVENING" | "FULL_DAY";

export type RollCallStatus = "PRESENT" | "HALF_DAY" | "ABSENT" | "PAID_LEAVE";

export type LabourRole = "HOUSEKEEPING" | "MAINTENANCE" | "SECURITY" | "FRONT_DESK";

export type WageType = "DAILY" | "MONTHLY";

export type TicketCategory = "CARDIO" | "FREE_WEIGHTS" | "CABLES" | "FACILITY_HVAC" | "OTHER";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "FIXED";

export interface PackageTier {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  ptIncluded: boolean;
  description: string;
  features: string[];
  isActive: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  receiptNo: string;
  transactionRef?: string;
  notes?: string;
  recordedBy?: string;
}

export interface RenewalRecord {
  id: string;
  renewalDate: string;
  packageId: string;
  packageName: string;
  durationDays: number;
  previousEndDate: string;
  newEndDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  receiptNo: string;
}

export interface FreezeRecord {
  isFrozen: boolean;
  frozenAt?: string;
  resumedAt?: string;
  totalFrozenDays?: number;
  reason?: string;
}

export interface ClientMember {
  id: string;
  memberId: string; // e.g. MR-2026-0142
  name: string;
  phone: string;
  email: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  age?: number;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  joinDate: string;
  packageId: string;
  packageName: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  status: MembershipStatus;
  freezeDetails: FreezeRecord;
  assignedTrainerId?: string;
  assignedTrainerName?: string;
  totalPackagePrice: number;
  totalAmountPaid: number;
  pendingBalance: number;
  payments: PaymentRecord[];
  renewalHistory: RenewalRecord[];
  sevenDaySent: boolean;
  threeDaySent: boolean;
  expiryDaySent: boolean;
  lastReminderSentAt?: string;
  notes?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trainer {
  id: string;
  employeeCode: string; // e.g. TR-001
  name: string;
  phone: string;
  email: string;
  specializations: string[];
  certifications: string[];
  shift: ShiftType;
  baseSalary: number;
  ptCommissionPercent: number; // e.g. 20%
  assignedClientsCount: number;
  assignedClientIds: string[];
  joiningDate: string;
  status: "ACTIVE" | "ON_LEAVE" | "INACTIVE";
  avatarUrl?: string;
  notes?: string;
}

export interface SalaryAdjustment {
  id: string;
  type: "ADVANCE" | "DEDUCTION" | "BONUS";
  amount: number;
  date: string;
  reason: string;
}

export interface LabourStaff {
  id: string;
  staffCode: string; // e.g. LB-101
  name: string;
  phone: string;
  role: LabourRole;
  shift: ShiftType;
  idProofType: "AADHAAR" | "PAN" | "VOTER_ID" | "DRIVING_LICENSE";
  idProofNumber: string;
  wageType: WageType;
  baseWage: number; // daily rate or monthly salary
  advances: SalaryAdjustment[];
  deductions: SalaryAdjustment[];
  joiningDate: string;
  status: "ACTIVE" | "INACTIVE";
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  personnelType: "TRAINER" | "LABOUR";
  personnelId: string;
  personnelName: string;
  role: string;
  shift: ShiftType;
  status: RollCallStatus;
  notes?: string;
  updatedAt: string;
}

export interface MaintenanceTicket {
  id: string;
  ticketNumber: string; // e.g. TICK-2026-081
  equipmentName: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  reportedDate: string;
  reportedBy: string;
  assignedToStaffId?: string;
  assignedToStaffName?: string;
  issueDescription: string;
  resolutionNotes?: string;
  fixedDate?: string;
}

export interface ReminderLog {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  email: string;
  channel: "WHATSAPP" | "EMAIL" | "BOTH";
  triggerType: "CRON_7_DAY" | "MANUAL_RESEND" | "3_DAY_FOLLOWUP" | "EXPIRY_DAY";
  sentAt: string;
  status: "DELIVERED" | "FAILED" | "SIMULATED";
  recipientContact: string;
  previewMessage: string;
  daysRemaining: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  type: "RENEWAL" | "NEW_MEMBER" | "FREEZE" | "ATTENDANCE" | "MAINTENANCE" | "REMINDER" | "SYSTEM";
  timestamp: string;
  actor: string;
  badgeColor?: string;
}

export interface DashboardMetrics {
  totalActiveMembers: number;
  expiringWithin7Days: number;
  monthlyRevenue: number;
  revenueChangePercent: number;
  staffOnDutyToday: {
    trainersOnDuty: number;
    labourOnDuty: number;
    totalOnDuty: number;
    totalStaff: number;
  };
  membershipBreakdown: {
    active: number;
    expiringSoon: number;
    expired: number;
    frozen: number;
  };
  revenueTrend: Array<{
    period: string;
    revenue: number;
    renewals: number;
    newMembers: number;
  }>;
  retentionTrend: Array<{
    month: string;
    rate: number;
    activeCount: number;
  }>;
  recentActivities: ActivityItem[];
}
