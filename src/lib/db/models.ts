import mongoose, { Schema, Document, Model } from "mongoose";

// Counter Schema for Atomic ID Generation
const CounterSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    seq: { type: Number, default: 0 },
    clientSeq: { type: Number, default: 0 },
    receiptSeq: { type: Number, default: 0 },
    ticketSeq: { type: Number, default: 45 },
  },
  { timestamps: true }
);

// Client Schema
const ClientSchema = new Schema(
  {
    id: { type: String, index: true },
    memberId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"], default: "MALE" },
    age: { type: Number, default: 25 },
    emergencyContact: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      relation: { type: String, default: "" },
    },
    joinDate: { type: String, required: true },
    packageId: { type: String, required: true },
    packageName: { type: String, required: true },
    durationDays: { type: Number, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["ACTIVE", "EXPIRING_SOON", "EXPIRED", "FROZEN"],
      default: "ACTIVE",
      index: true,
    },
    freezeDetails: {
      isFrozen: { type: Boolean, default: false },
      frozenAt: { type: String },
      resumedAt: { type: String },
      totalFrozenDays: { type: Number, default: 0 },
      reason: { type: String },
    },
    assignedTrainerId: { type: String },
    assignedTrainerName: { type: String },
    totalPackagePrice: { type: Number, required: true },
    totalAmountPaid: { type: Number, required: true },
    pendingBalance: { type: Number, default: 0 },
    payments: [
      {
        id: String,
        amount: Number,
        method: String,
        date: String,
        receiptNo: String,
        transactionRef: String,
        notes: String,
        recordedBy: String,
      },
    ],
    renewalHistory: [
      {
        id: String,
        renewalDate: String,
        packageId: String,
        packageName: String,
        durationDays: Number,
        previousEndDate: String,
        newEndDate: String,
        amount: Number,
        paymentMethod: String,
        receiptNo: String,
      },
    ],
    sevenDaySent: { type: Boolean, default: false },
    threeDaySent: { type: Boolean, default: false },
    expiryDaySent: { type: Boolean, default: false },
    lastReminderSentAt: { type: String },
    notes: { type: String, default: "" },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Trainer Schema
const TrainerSchema = new Schema(
  {
    id: { type: String, index: true },
    employeeCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    specializations: [{ type: String }],
    certifications: [{ type: String }],
    shift: { type: String, enum: ["MORNING", "EVENING", "FULL_DAY"], default: "FULL_DAY" },
    baseSalary: { type: Number, required: true },
    ptCommissionPercent: { type: Number, default: 20 },
    assignedClientsCount: { type: Number, default: 0 },
    assignedClientIds: [{ type: String }],
    joiningDate: { type: String, required: true },
    status: { type: String, enum: ["ACTIVE", "ON_LEAVE", "INACTIVE"], default: "ACTIVE" },
    notes: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Labour Schema
const LabourSchema = new Schema(
  {
    id: { type: String, index: true },
    staffCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    role: {
      type: String,
      enum: ["HOUSEKEEPING", "MAINTENANCE", "SECURITY", "FRONT_DESK"],
      required: true,
    },
    shift: { type: String, enum: ["MORNING", "EVENING", "FULL_DAY"], default: "MORNING" },
    idProofType: { type: String, default: "AADHAAR" },
    idProofNumber: { type: String, required: true },
    wageType: { type: String, enum: ["DAILY", "MONTHLY"], default: "MONTHLY" },
    baseWage: { type: Number, required: true },
    advances: [{ type: Schema.Types.Mixed }],
    deductions: [{ type: Schema.Types.Mixed }],
    joiningDate: { type: String, required: true },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
    notes: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Package Tier Schema
const PackageSchema = new Schema(
  {
    id: { type: String, index: true },
    name: { type: String, required: true },
    durationDays: { type: Number, required: true },
    price: { type: Number, required: true },
    ptIncluded: { type: Boolean, default: false },
    description: { type: String, default: "" },
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Attendance Schema
const AttendanceSchema = new Schema(
  {
    id: { type: String, index: true },
    date: { type: String, required: true, index: true },
    personnelType: { type: String, enum: ["TRAINER", "LABOUR"], required: true },
    personnelId: { type: String, required: true },
    personnelName: { type: String, required: true },
    role: { type: String, required: true },
    shift: { type: String, required: true },
    status: {
      type: String,
      enum: ["PRESENT", "HALF_DAY", "ABSENT", "PAID_LEAVE"],
      default: "PRESENT",
    },
    notes: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Maintenance Ticket Schema
const MaintenanceTicketSchema = new Schema(
  {
    id: { type: String, index: true },
    ticketNumber: { type: String, required: true, unique: true },
    equipmentName: { type: String, required: true },
    category: {
      type: String,
      enum: ["CARDIO", "FREE_WEIGHTS", "CABLES", "FACILITY_HVAC", "OTHER"],
      required: true,
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
    },
    status: {
      type: String,
      enum: ["OPEN", "IN_PROGRESS", "FIXED"],
      default: "OPEN",
    },
    reportedDate: { type: String, required: true },
    reportedBy: { type: String, required: true },
    assignedToStaffId: { type: String },
    assignedToStaffName: { type: String },
    issueDescription: { type: String, required: true },
    resolutionNotes: { type: String },
    fixedDate: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Reminder Log Schema
const ReminderLogSchema = new Schema(
  {
    id: { type: String, index: true },
    memberId: { type: String, required: true },
    memberName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    channel: { type: String, enum: ["WHATSAPP", "EMAIL", "BOTH"], required: true },
    triggerType: {
      type: String,
      enum: ["CRON_7_DAY", "MANUAL_RESEND", "3_DAY_FOLLOWUP", "EXPIRY_DAY"],
      required: true,
    },
    sentAt: { type: String, required: true },
    status: { type: String, enum: ["DELIVERED", "FAILED", "SIMULATED"], default: "DELIVERED" },
    recipientContact: { type: String, required: true },
    previewMessage: { type: String, required: true },
    daysRemaining: { type: Number, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Activity Log Schema
const ActivitySchema = new Schema(
  {
    id: { type: String, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, required: true },
    timestamp: { type: String, required: true },
    actor: { type: String, required: true },
    badgeColor: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// User Authentication & RBAC Schema
const UserSchema = new Schema(
  {
    id: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "", trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["ADMIN", "RECEPTIONIST", "CUSTOMER"],
      default: "CUSTOMER",
      index: true,
    },
    linkedClientId: { type: String },
    resetTokenHash: { type: String },
    resetTokenExpiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        delete ret.passwordHash;
        delete ret.resetTokenHash;
        delete ret.resetTokenExpiresAt;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        if (!ret.id && ret._id) ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

export const CounterModel = mongoose.models.Counter || mongoose.model("Counter", CounterSchema, "counters");
export const ClientModel = mongoose.models.Client || mongoose.model("Client", ClientSchema, "clients");
export const TrainerModel = mongoose.models.Trainer || mongoose.model("Trainer", TrainerSchema, "trainers");
export const LabourModel = mongoose.models.Labour || mongoose.model("Labour", LabourSchema, "labour");
export const PackageModel = mongoose.models.Package || mongoose.model("Package", PackageSchema, "packages");
export const AttendanceModel = mongoose.models.Attendance || mongoose.model("Attendance", AttendanceSchema, "attendances");
export const MaintenanceTicketModel = mongoose.models.MaintenanceTicket || mongoose.model("MaintenanceTicket", MaintenanceTicketSchema, "maintenancetickets");
export const ReminderLogModel = mongoose.models.ReminderLog || mongoose.model("ReminderLog", ReminderLogSchema, "reminderlogs");
export const ActivityModel = mongoose.models.Activity || mongoose.model("Activity", ActivitySchema, "activities");
export const UserModel = mongoose.models.User || mongoose.model("User", UserSchema, "users");
