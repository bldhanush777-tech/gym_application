import mongoose from "mongoose";
import { connectToDatabase } from "./connect";
import {
  ClientModel,
  TrainerModel,
  LabourModel,
  PackageModel,
  AttendanceModel,
  MaintenanceTicketModel,
  ReminderLogModel,
  ActivityModel,
  CounterModel,
  UserModel,
} from "./models";
import { hashPassword } from "../auth/password";
import {
  initialClients,
  initialTrainers,
  initialLabourStaff,
  initialPackages,
  initialMaintenanceTickets,
  initialAttendance,
  initialReminderLogs,
  initialActivities,
} from "./seedData";
import {
  ClientMember,
  Trainer,
  LabourStaff,
  PackageTier,
  MaintenanceTicket,
  AttendanceRecord,
  ReminderLog,
  ActivityItem,
  PaymentMethod,
  RollCallStatus,
  DashboardMetrics,
} from "@/types";
import {
  calculateExpirationDate,
  formatDate,
  generateMemberId,
  generateReceiptNumber,
  generateTicketNumber,
  getDaysRemaining,
} from "../utils";
import { parseISO, addDays, differenceInDays } from "date-fns";

let isInitialized = false;

async function ensureBootstrapUsers() {
  const adminCount = await UserModel.countDocuments({ role: "ADMIN" });
  if (adminCount === 0) {
    const adminEmail = (process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@musclerepair.com").toLowerCase().trim();
    const adminPass = process.env.BOOTSTRAP_ADMIN_PASSWORD || "Admin@MuscleRepair2026";
    const adminName = process.env.BOOTSTRAP_ADMIN_NAME || "Rohan Batra";

    await UserModel.findOneAndUpdate(
      { email: adminEmail },
      {
        $setOnInsert: {
          id: "usr-admin-01",
          name: adminName,
          email: adminEmail,
          phone: "+91 98200 00001",
          passwordHash: hashPassword(adminPass),
          role: "ADMIN",
          isActive: true,
        },
      },
      { upsert: true }
    );
  }

  const recCount = await UserModel.countDocuments({ role: "RECEPTIONIST" });
  if (recCount === 0) {
    const recEmail = (process.env.BOOTSTRAP_RECEPTIONIST_EMAIL || "frontdesk@musclerepair.com").toLowerCase().trim();
    const recPass = process.env.BOOTSTRAP_RECEPTIONIST_PASSWORD || "Desk@MuscleRepair2026";
    const recName = process.env.BOOTSTRAP_RECEPTIONIST_NAME || "Pooja Malhotra";

    await UserModel.findOneAndUpdate(
      { email: recEmail },
      {
        $setOnInsert: {
          id: "usr-rec-02",
          name: recName,
          email: recEmail,
          phone: "+91 98200 00002",
          passwordHash: hashPassword(recPass),
          role: "RECEPTIONIST",
          isActive: true,
        },
      },
      { upsert: true }
    );
  }
}

export async function ensureDbInitialized() {
  await connectToDatabase();
  if (isInitialized) return;

  try {
    await ensureBootstrapUsers();

    const packageCount = await PackageModel.countDocuments();
    if (packageCount === 0) {
      console.log("🌱 [MONGODB] Initializing default packages, trainers, and facility staff...");

      // Seed baseline operational collections (packages, trainers, staff, tickets, attendances)
      // Client collection is left completely clean/empty for real client onboarding
      await Promise.all([
        PackageModel.insertMany(initialPackages),
        TrainerModel.insertMany(initialTrainers),
        LabourModel.insertMany(initialLabourStaff),
        MaintenanceTicketModel.insertMany(initialMaintenanceTickets),
        AttendanceModel.insertMany(initialAttendance),
        ActivityModel.insertMany(initialActivities),
        CounterModel.findOneAndUpdate(
          { name: "global_counters" },
          { clientSeq: 0, receiptSeq: 0, ticketSeq: 45 },
          { upsert: true }
        ),
      ]);

      console.log("✅ [MONGODB] Baseline packages and staff written to MongoDB! Clients ready for entry.");
    }
    isInitialized = true;
  } catch (err: any) {
    console.error("❌ [MONGODB] Initialization error:", err.message);
  }
}

// Helper to sanitize Mongoose lean objects to our TypeScript interfaces
function mapDoc<T>(doc: any): T {
  if (!doc) return doc;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (!obj.id && obj._id) {
    obj.id = obj._id.toString();
  }
  return obj as T;
}

// --- CLIENT OPERATIONS ---
export async function getClientsFromDb(options?: {
  status?: string;
  search?: string;
}): Promise<ClientMember[]> {
  await ensureDbInitialized();

  const filter: any = {};
  if (options?.status && options.status !== "ALL") {
    filter.status = options.status;
  }

  if (options?.search && options.search.trim()) {
    const q = options.search.trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { memberId: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }

  const rawClients = await ClientModel.find(filter).sort({ endDate: 1 }).lean();

  // Evaluate dynamic status
  const clients: ClientMember[] = [];
  for (const c of rawClients) {
    let dynamicStatus = c.status;
    if (c.status !== "FROZEN") {
      const days = getDaysRemaining(c.endDate);
      if (days < 0) {
        dynamicStatus = "EXPIRED";
      } else if (days <= 7) {
        dynamicStatus = "EXPIRING_SOON";
      } else {
        dynamicStatus = "ACTIVE";
      }

      // If status shifted dynamically, update MongoDB in background
      if (dynamicStatus !== c.status) {
        await ClientModel.updateOne({ _id: c._id }, { status: dynamicStatus });
        c.status = dynamicStatus;
      }
    }

    const mapped = mapDoc<ClientMember>(c);
    clients.push(mapped);
  }

  return clients;
}

export async function getClientByIdFromDb(id: string): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) {
    query.$or.push({ _id: id });
  }
  const client = await ClientModel.findOne(query).lean();
  return client ? mapDoc<ClientMember>(client) : null;
}

export async function createClientInDb(payload: Partial<ClientMember>): Promise<ClientMember> {
  await ensureDbInitialized();

  // Fetch package
  const pkg: any = payload.packageId
    ? await PackageModel.findOne({ $or: [{ id: payload.packageId }, { _id: mongoose.Types.ObjectId.isValid(payload.packageId) ? payload.packageId : null }] }).lean()
    : await PackageModel.findOne().lean();

  const pkgName = pkg?.name || payload.packageName || "Iron Starter";
  const durationDays = payload.durationDays || pkg?.durationDays || 30;
  const startDate = payload.startDate || new Date().toISOString().split("T")[0];
  const endDate = calculateExpirationDate(startDate, durationDays);

  // Atomic counter increment
  const counter = await CounterModel.findOneAndUpdate(
    { name: "global_counters" },
    { $inc: { clientSeq: 1, receiptSeq: 1 } },
    { upsert: true, new: true }
  );

  const memberId = generateMemberId(counter?.clientSeq != null ? counter.clientSeq : 1);
  const receiptNo = generateReceiptNumber(counter?.receiptSeq != null ? counter.receiptSeq : 1);
  const price = payload.totalPackagePrice ?? pkg?.price ?? 2500;
  const amountPaid = payload.totalAmountPaid ?? price;
  const pendingBalance = Math.max(0, price - amountPaid);

  const newPayment = {
    id: `pay-${Date.now()}`,
    amount: amountPaid,
    method: (payload.payments?.[0]?.method as PaymentMethod) || "UPI",
    date: startDate,
    receiptNo,
    notes: payload.payments?.[0]?.notes || "Initial enrollment fee",
    transactionRef: payload.payments?.[0]?.transactionRef || `TXN-${Date.now().toString().slice(-6)}`,
  };

  const clientData = {
    id: `client-${Date.now()}`,
    memberId,
    name: payload.name || "Unnamed Lifter",
    phone: payload.phone || "9999999999",
    email: payload.email || "",
    gender: payload.gender || "MALE",
    age: payload.age || 25,
    emergencyContact: payload.emergencyContact || { name: "", phone: "", relation: "" },
    joinDate: startDate,
    packageId: pkg?.id || payload.packageId || "pkg-1",
    packageName: pkgName,
    durationDays,
    startDate,
    endDate,
    status: "ACTIVE",
    freezeDetails: { isFrozen: false },
    assignedTrainerId: payload.assignedTrainerId,
    assignedTrainerName: payload.assignedTrainerName,
    totalPackagePrice: price,
    totalAmountPaid: amountPaid,
    pendingBalance,
    payments: [newPayment],
    renewalHistory: [],
    sevenDaySent: false,
    threeDaySent: false,
    expiryDaySent: false,
    notes: payload.notes || "",
  };

  const created = await ClientModel.create(clientData);

  // If assigned to a trainer, increment trainer's count
  if (clientData.assignedTrainerId) {
    await TrainerModel.findOneAndUpdate(
      { $or: [{ id: clientData.assignedTrainerId }, { _id: mongoose.Types.ObjectId.isValid(clientData.assignedTrainerId) ? clientData.assignedTrainerId : null }] },
      { $inc: { assignedClientsCount: 1 }, $push: { assignedClientIds: created.id || created._id.toString() } }
    );
  }

  await addActivityInDb({
    title: "New Member Enrolled",
    description: `${clientData.name} (${clientData.memberId}) enrolled in ${pkgName} in MongoDB.`,
    type: "NEW_MEMBER",
    actor: "Front Desk",
    badgeColor: "emerald",
  });

  return mapDoc<ClientMember>(created);
}

export async function updateClientInDb(
  id: string,
  payload: Partial<ClientMember>
): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) {
    query.$or.push({ _id: id });
  }

  const existing = await ClientModel.findOne(query);
  if (!existing) return null;

  // If package changed, re-calc dates
  if (payload.packageId && payload.packageId !== existing.packageId) {
    const pkg: any = await PackageModel.findOne({ $or: [{ id: payload.packageId }, { _id: mongoose.Types.ObjectId.isValid(payload.packageId) ? payload.packageId : null }] }).lean();
    if (pkg) {
      payload.packageName = pkg.name;
      payload.durationDays = pkg.durationDays;
      payload.endDate = calculateExpirationDate(existing.startDate, pkg.durationDays);
    }
  }

  const updated = await ClientModel.findOneAndUpdate(query, { $set: payload }, { new: true }).lean();
  return updated ? mapDoc<ClientMember>(updated) : null;
}

export async function deleteClientInDb(id: string): Promise<boolean> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) {
    query.$or.push({ _id: id });
  }
  const res = await ClientModel.findOneAndDelete(query);
  return Boolean(res);
}

// Quick Renew Chaining with zero days lost
export async function renewClientInDb(
  id: string,
  packageId: string,
  paymentMethod: PaymentMethod,
  amountPaid: number,
  notes?: string
): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) query.$or.push({ _id: id });

  const client = await ClientModel.findOne(query);
  if (!client) return null;

  const pkg: any = await PackageModel.findOne({ $or: [{ id: packageId }, { _id: mongoose.Types.ObjectId.isValid(packageId) ? packageId : null }] }).lean();
  const pkgPrice = pkg?.price || 2500;
  const pkgDuration = pkg?.durationDays || 30;
  const pkgName = pkg?.name || "Iron Starter";

  const today = new Date().toISOString().split("T")[0];
  const isStillActive = client.endDate >= today && client.status !== "EXPIRED";
  const baseDate = isStillActive ? client.endDate : today;
  const newEndDate = calculateExpirationDate(baseDate, pkgDuration);

  // Counter
  const counter = await CounterModel.findOneAndUpdate(
    { name: "global_counters" },
    { $inc: { receiptSeq: 1 } },
    { upsert: true, new: true }
  );
  const receiptNo = generateReceiptNumber(counter?.receiptSeq != null ? counter.receiptSeq : 1);

  const renewalRecord = {
    id: `ren-${Date.now()}`,
    renewalDate: today,
    packageId: pkg?.id || packageId,
    packageName: pkgName,
    durationDays: pkgDuration,
    previousEndDate: client.endDate,
    newEndDate,
    amount: amountPaid,
    paymentMethod,
    receiptNo,
  };

  const paymentRecord = {
    id: `pay-${Date.now()}`,
    amount: amountPaid,
    method: paymentMethod,
    date: today,
    receiptNo,
    notes: notes || `Quick Renew chained for ${pkgName}`,
    transactionRef: `RNW-${Date.now().toString().slice(-6)}`,
  };

  client.renewalHistory.unshift(renewalRecord);
  client.payments.unshift(paymentRecord);
  client.packageId = pkg?.id || packageId;
  client.packageName = pkgName;
  client.durationDays = pkgDuration;
  client.endDate = newEndDate;
  client.status = "ACTIVE";
  client.totalPackagePrice += pkgPrice;
  client.totalAmountPaid += amountPaid;
  client.pendingBalance = Math.max(0, client.totalPackagePrice - client.totalAmountPaid);
  client.sevenDaySent = false;
  client.threeDaySent = false;
  client.expiryDaySent = false;

  await client.save();

  await addActivityInDb({
    title: "Quick Renew Processed in MongoDB",
    description: `${client.name} (${client.memberId}) renewed for ${pkgDuration} days. New expiry: ${formatDate(newEndDate)}.`,
    type: "RENEWAL",
    actor: "Receptionist",
    badgeColor: "emerald",
  });

  return mapDoc<ClientMember>(client);
}

// Freeze / Unfreeze
export async function freezeClientInDb(id: string, reason = "Client requested pause"): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) query.$or.push({ _id: id });

  const client = await ClientModel.findOne(query);
  if (!client) return null;

  client.status = "FROZEN";
  client.freezeDetails = {
    isFrozen: true,
    frozenAt: new Date().toISOString(),
    reason,
    totalFrozenDays: client.freezeDetails?.totalFrozenDays || 0,
  };

  await client.save();

  await addActivityInDb({
    title: "Membership Frozen in MongoDB",
    description: `${client.name} placed on pause. Reason: ${reason}.`,
    type: "FREEZE",
    actor: "Admin",
    badgeColor: "cyan",
  });

  return mapDoc<ClientMember>(client);
}

export async function unfreezeClientInDb(id: string): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) query.$or.push({ _id: id });

  const client = await ClientModel.findOne(query);
  if (!client || !client.freezeDetails?.isFrozen) return null;

  const frozenAt = client.freezeDetails.frozenAt ? parseISO(client.freezeDetails.frozenAt) : new Date();
  const now = new Date();
  const pausedDays = Math.max(1, differenceInDays(now, frozenAt));

  const currentEnd = parseISO(client.endDate);
  const newEnd = addDays(currentEnd, pausedDays).toISOString().split("T")[0];

  client.endDate = newEnd;
  client.freezeDetails = {
    isFrozen: false,
    frozenAt: undefined,
    resumedAt: now.toISOString(),
    totalFrozenDays: (client.freezeDetails.totalFrozenDays || 0) + pausedDays,
    reason: undefined,
  };

  const daysLeft = getDaysRemaining(newEnd);
  client.status = daysLeft <= 7 ? "EXPIRING_SOON" : "ACTIVE";

  await client.save();

  await addActivityInDb({
    title: "Membership Resumed in MongoDB",
    description: `${client.name} resumed after ${pausedDays} paused days. Shifted expiry to ${formatDate(newEnd)}.`,
    type: "FREEZE",
    actor: "Admin",
    badgeColor: "emerald",
  });

  return mapDoc<ClientMember>(client);
}

export async function addPaymentInDb(
  id: string,
  amount: number,
  method: PaymentMethod,
  notes?: string
): Promise<ClientMember | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { memberId: id }] };
  if (mongoose.Types.ObjectId.isValid(id)) query.$or.push({ _id: id });

  const client = await ClientModel.findOne(query);
  if (!client) return null;

  const counter = await CounterModel.findOneAndUpdate(
    { name: "global_counters" },
    { $inc: { receiptSeq: 1 } },
    { upsert: true, new: true }
  );
  const receiptNo = generateReceiptNumber(counter?.receiptSeq != null ? counter.receiptSeq : 1);

  const payment = {
    id: `pay-${Date.now()}`,
    amount,
    method,
    date: new Date().toISOString().split("T")[0],
    receiptNo,
    notes: notes || "Pending balance settlement",
    transactionRef: `BAL-${Date.now().toString().slice(-6)}`,
  };

  client.payments.unshift(payment);
  client.totalAmountPaid += amount;
  client.pendingBalance = Math.max(0, client.totalPackagePrice - client.totalAmountPaid);

  await client.save();
  return mapDoc<ClientMember>(client);
}

// --- PACKAGES ---
export async function getPackagesFromDb(): Promise<PackageTier[]> {
  await ensureDbInitialized();
  const pkgs = await PackageModel.find().lean();
  return pkgs.map((p) => mapDoc<PackageTier>(p));
}

export async function createPackageInDb(data: Partial<PackageTier>): Promise<PackageTier> {
  await ensureDbInitialized();
  const newPkg = await PackageModel.create({
    id: `pkg-${Date.now()}`,
    name: data.name || "Custom Tier",
    durationDays: Number(data.durationDays) || 30,
    price: Number(data.price) || 2000,
    ptIncluded: Boolean(data.ptIncluded),
    description: data.description || "",
    features: data.features || ["Gym floor access", "Locker access"],
    isActive: true,
  });
  return mapDoc<PackageTier>(newPkg);
}

export async function updatePackageInDb(id: string, data: Partial<PackageTier>): Promise<PackageTier | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const updated = await PackageModel.findOneAndUpdate(query, { $set: data }, { new: true }).lean();
  return updated ? mapDoc<PackageTier>(updated) : null;
}

export async function deletePackageInDb(id: string): Promise<boolean> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const res = await PackageModel.findOneAndDelete(query);
  return Boolean(res);
}

// --- TRAINERS ---
export async function getTrainersFromDb(): Promise<Trainer[]> {
  await ensureDbInitialized();
  const trainers = await TrainerModel.find().lean();
  const clients = await ClientModel.find({ status: "ACTIVE" }, { assignedTrainerId: 1, id: 1 }).lean();

  return trainers.map((t: any) => {
    const activeClients = clients.filter((c: any) => c.assignedTrainerId === t.id || c.assignedTrainerId === c._id?.toString());
    const mapped = mapDoc<Trainer>(t);
    mapped.assignedClientsCount = activeClients.length;
    mapped.assignedClientIds = activeClients.map((c: any) => c.id || c._id?.toString());
    return mapped;
  });
}

export async function createTrainerInDb(data: Partial<Trainer>): Promise<Trainer> {
  await ensureDbInitialized();
  const count = await TrainerModel.countDocuments();
  const trainer = await TrainerModel.create({
    id: `tr-${Date.now()}`,
    employeeCode: data.employeeCode || `TR-00${count + 1}`,
    name: data.name || "New Trainer",
    phone: data.phone || "9999900000",
    email: data.email || "trainer@musclerepair.com",
    specializations: data.specializations || ["Strength Training"],
    certifications: data.certifications || ["Certified Fitness Coach"],
    shift: data.shift || "FULL_DAY",
    baseSalary: Number(data.baseSalary) || 25000,
    ptCommissionPercent: Number(data.ptCommissionPercent) || 20,
    assignedClientsCount: 0,
    assignedClientIds: [],
    joiningDate: data.joiningDate || new Date().toISOString().split("T")[0],
    status: "ACTIVE",
    notes: data.notes || "",
  });
  return mapDoc<Trainer>(trainer);
}

export async function updateTrainerInDb(id: string, data: Partial<Trainer>): Promise<Trainer | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { employeeCode: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const updated = await TrainerModel.findOneAndUpdate(query, { $set: data }, { new: true }).lean();
  return updated ? mapDoc<Trainer>(updated) : null;
}

export async function deleteTrainerInDb(id: string): Promise<boolean> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { employeeCode: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const res = await TrainerModel.findOneAndDelete(query);
  return Boolean(res);
}

// --- LABOUR & FACILITY STAFF ---
export async function getLabourStaffFromDb(): Promise<LabourStaff[]> {
  await ensureDbInitialized();
  const staff = await LabourModel.find().lean();
  return staff.map((s) => mapDoc<LabourStaff>(s));
}

export async function createLabourStaffInDb(data: Partial<LabourStaff>): Promise<LabourStaff> {
  await ensureDbInitialized();
  const count = await LabourModel.countDocuments();
  const newStaff = await LabourModel.create({
    id: `lb-${Date.now()}`,
    staffCode: data.staffCode || `LB-${100 + count + 1}`,
    name: data.name || "New Staff",
    phone: data.phone || "9999900000",
    role: data.role || "HOUSEKEEPING",
    shift: data.shift || "MORNING",
    idProofType: data.idProofType || "AADHAAR",
    idProofNumber: data.idProofNumber || "XXXX-XXXX-0000",
    wageType: data.wageType || "MONTHLY",
    baseWage: Number(data.baseWage) || 16000,
    advances: [],
    deductions: [],
    joiningDate: data.joiningDate || new Date().toISOString().split("T")[0],
    status: "ACTIVE",
    notes: data.notes || "",
  });
  return mapDoc<LabourStaff>(newStaff);
}

export async function updateLabourStaffInDb(id: string, data: Partial<LabourStaff>): Promise<LabourStaff | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { staffCode: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const updated = await LabourModel.findOneAndUpdate(query, { $set: data }, { new: true }).lean();
  return updated ? mapDoc<LabourStaff>(updated) : null;
}

export async function deleteLabourStaffInDb(id: string): Promise<boolean> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { staffCode: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };
  const res = await LabourModel.findOneAndDelete(query);
  return Boolean(res);
}

export async function addSalaryAdjustmentInDb(
  staffId: string,
  type: "ADVANCE" | "DEDUCTION" | "BONUS",
  amount: number,
  reason: string
): Promise<LabourStaff | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id: staffId }, { staffCode: staffId }, { _id: mongoose.Types.ObjectId.isValid(staffId) ? staffId : null }] };

  const adjustment = {
    id: `adj-${Date.now()}`,
    type,
    amount: Number(amount),
    date: new Date().toISOString().split("T")[0],
    reason,
  };

  const update = type === "ADVANCE" ? { $push: { advances: adjustment } } : { $push: { deductions: adjustment } };

  const updated = await LabourModel.findOneAndUpdate(query, update, { new: true }).lean();
  return updated ? mapDoc<LabourStaff>(updated) : null;
}

// --- ATTENDANCE ROLL CALL ---
export async function getAttendanceFromDb(date = new Date().toISOString().split("T")[0]): Promise<AttendanceRecord[]> {
  await ensureDbInitialized();
  const existing = await AttendanceModel.find({ date }).lean();
  if (existing.length > 0) {
    return existing.map((a) => mapDoc<AttendanceRecord>(a));
  }

  // Generate draft placeholder attendance from active trainers and staff
  const drafts: AttendanceRecord[] = [];
  const trainers = await TrainerModel.find({ status: "ACTIVE" }).lean();
  trainers.forEach((t: any) => {
    drafts.push({
      id: `att-tr-${t.id || t._id}-${date}`,
      date,
      personnelType: "TRAINER",
      personnelId: t.id || t._id?.toString() || "",
      personnelName: t.name,
      role: "Trainer Coach",
      shift: t.shift,
      status: "PRESENT",
      updatedAt: new Date().toISOString(),
    });
  });

  const staff = await LabourModel.find({ status: "ACTIVE" }).lean();
  staff.forEach((s: any) => {
    drafts.push({
      id: `att-lb-${s.id || s._id}-${date}`,
      date,
      personnelType: "LABOUR",
      personnelId: s.id || s._id?.toString() || "",
      personnelName: s.name,
      role: s.role,
      shift: s.shift,
      status: "PRESENT",
      updatedAt: new Date().toISOString(),
    });
  });

  return drafts;
}

export async function saveBulkAttendanceInDb(
  date: string,
  records: Array<{ personnelId: string; status: RollCallStatus; notes?: string }>
): Promise<AttendanceRecord[]> {
  await ensureDbInitialized();

  // Delete existing records for this date
  await AttendanceModel.deleteMany({ date });

  const trainers = await TrainerModel.find().lean();
  const staff = await LabourModel.find().lean();

  const toInsert: any[] = [];
  for (const item of records) {
    const tr: any = trainers.find((t: any) => t.id === item.personnelId || t._id?.toString() === item.personnelId);
    const lb: any = staff.find((s: any) => s.id === item.personnelId || s._id?.toString() === item.personnelId);

    const personnelType = tr ? "TRAINER" : "LABOUR";
    const personnelName = tr ? tr.name : lb ? lb.name : "Staff";
    const role = tr ? "Trainer Coach" : lb ? lb.role : "Personnel";
    const shift = tr ? tr.shift : lb ? lb.shift : "FULL_DAY";

    toInsert.push({
      id: `att-${item.personnelId}-${date}`,
      date,
      personnelType,
      personnelId: item.personnelId,
      personnelName,
      role,
      shift,
      status: item.status,
      notes: item.notes || "",
    });
  }

  const inserted = await AttendanceModel.insertMany(toInsert);

  await addActivityInDb({
    title: "Bulk Roll-Call Saved in MongoDB",
    description: `Daily roll-call recorded for ${date}: ${records.length} personnel updated in MongoDB.`,
    type: "ATTENDANCE",
    actor: "Supervisor",
    badgeColor: "volt",
  });

  return inserted.map((a) => mapDoc<AttendanceRecord>(a));
}

// --- MAINTENANCE TICKETS ---
export async function getMaintenanceTicketsFromDb(): Promise<MaintenanceTicket[]> {
  await ensureDbInitialized();
  const tickets = await MaintenanceTicketModel.find().sort({ reportedDate: -1 }).lean();
  return tickets.map((t) => mapDoc<MaintenanceTicket>(t));
}

export async function createMaintenanceTicketInDb(data: Partial<MaintenanceTicket>): Promise<MaintenanceTicket> {
  await ensureDbInitialized();
  const counter = await CounterModel.findOneAndUpdate(
    { name: "global_counters" },
    { $inc: { ticketSeq: 1 } },
    { upsert: true, new: true }
  );

  const ticketNumber = generateTicketNumber(counter.ticketSeq || Date.now() % 1000);
  const newTicket = await MaintenanceTicketModel.create({
    id: `tick-${Date.now()}`,
    ticketNumber,
    equipmentName: data.equipmentName || "Fitness Equipment",
    category: data.category || "CARDIO",
    priority: data.priority || "MEDIUM",
    status: "OPEN",
    reportedDate: new Date().toISOString().split("T")[0],
    reportedBy: data.reportedBy || "Staff Member",
    assignedToStaffId: data.assignedToStaffId,
    assignedToStaffName: data.assignedToStaffName,
    issueDescription: data.issueDescription || "Needs inspection",
    resolutionNotes: data.resolutionNotes,
  });

  await addActivityInDb({
    title: "Maintenance Ticket Logged in MongoDB",
    description: `${newTicket.equipmentName} (${newTicket.ticketNumber}) saved in MongoDB as ${newTicket.priority}.`,
    type: "MAINTENANCE",
    actor: newTicket.reportedBy,
    badgeColor: "crimson",
  });

  return mapDoc<MaintenanceTicket>(newTicket);
}

export async function updateMaintenanceTicketInDb(
  id: string,
  data: Partial<MaintenanceTicket>
): Promise<MaintenanceTicket | null> {
  await ensureDbInitialized();
  const query: any = { $or: [{ id }, { ticketNumber: id }, { _id: mongoose.Types.ObjectId.isValid(id) ? id : null }] };

  if (data.status === "FIXED" && !data.fixedDate) {
    data.fixedDate = new Date().toISOString().split("T")[0];
  }

  const updated = await MaintenanceTicketModel.findOneAndUpdate(query, { $set: data }, { new: true }).lean();
  return updated ? mapDoc<MaintenanceTicket>(updated) : null;
}

// --- REMINDER LOGS ---
export async function getReminderLogsFromDb(): Promise<ReminderLog[]> {
  await ensureDbInitialized();
  const logs = await ReminderLogModel.find().sort({ sentAt: -1 }).lean();
  return logs.map((l) => mapDoc<ReminderLog>(l));
}

export async function addReminderLogInDb(log: Omit<ReminderLog, "id" | "sentAt">): Promise<ReminderLog> {
  await ensureDbInitialized();
  const newLog = await ReminderLogModel.create({
    ...log,
    id: `rem-${Date.now()}`,
    sentAt: new Date().toISOString(),
  });
  return mapDoc<ReminderLog>(newLog);
}

// --- ACTIVITIES ---
export async function getActivitiesFromDb(): Promise<ActivityItem[]> {
  await ensureDbInitialized();
  const acts = await ActivityModel.find().sort({ timestamp: -1 }).limit(25).lean();
  return acts.map((a) => mapDoc<ActivityItem>(a));
}

export async function addActivityInDb(act: Omit<ActivityItem, "id" | "timestamp">): Promise<ActivityItem> {
  await ensureDbInitialized();
  const newAct = await ActivityModel.create({
    ...act,
    id: `act-${Date.now()}`,
    timestamp: new Date().toISOString(),
  });
  return mapDoc<ActivityItem>(newAct);
}

// --- DASHBOARD METRICS FROM MONGODB ---
export async function getDashboardMetricsFromDb(): Promise<DashboardMetrics> {
  await ensureDbInitialized();
  const allClients = await getClientsFromDb();
  const today = new Date().toISOString().split("T")[0];

  const activeMembers = allClients.filter((c) => c.status === "ACTIVE" || c.status === "EXPIRING_SOON");
  const expiringSoon = allClients.filter((c) => {
    const days = getDaysRemaining(c.endDate);
    return days >= 0 && days <= 7 && c.status !== "FROZEN";
  });
  const expiredCount = allClients.filter((c) => c.status === "EXPIRED" || getDaysRemaining(c.endDate) < 0).length;
  const frozenCount = allClients.filter((c) => c.status === "FROZEN").length;

  const currentMonthPrefix = today.slice(0, 7);
  let monthlyRevenue = 0;
  allClients.forEach((c) => {
    c.payments?.forEach((p) => {
      if (p.date && p.date.startsWith(currentMonthPrefix)) {
        monthlyRevenue += p.amount;
      }
    });
  });

  const todayAttendance = await getAttendanceFromDb(today);
  const presentAttendance = todayAttendance.filter((a) => a.status === "PRESENT" || a.status === "HALF_DAY");
  const trainersOnDuty = presentAttendance.filter((a) => a.personnelType === "TRAINER").length;
  const labourOnDuty = presentAttendance.filter((a) => a.personnelType === "LABOUR").length;

  const totalTrainers = await TrainerModel.countDocuments();
  const totalLabour = await LabourModel.countDocuments();

  const activities = await getActivitiesFromDb();

  // Compute real 6-month revenue & retention aggregations directly from MongoDB clients
  const nowDate = new Date();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueTrend: DashboardMetrics["revenueTrend"] = [];
  const retentionTrend: DashboardMetrics["retentionTrend"] = [];

  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(nowDate.getFullYear(), nowDate.getMonth() - offset, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = offset === 0 ? `${monthNames[d.getMonth()]} (MTD)` : monthNames[d.getMonth()];

    let rev = 0;
    let renewals = 0;
    let newMembers = 0;
    let activeInMonth = 0;

    allClients.forEach((c) => {
      if (c.joinDate && c.joinDate.startsWith(ym)) {
        newMembers++;
      }
      c.payments?.forEach((p) => {
        if (p.date && p.date.startsWith(ym)) {
          rev += p.amount || 0;
        }
      });
      c.renewalHistory?.forEach((r) => {
        if (r.renewalDate && r.renewalDate.startsWith(ym)) {
          renewals++;
        }
      });
      if (c.startDate && c.endDate && c.startDate.slice(0, 7) <= ym && c.endDate.slice(0, 7) >= ym) {
        activeInMonth++;
      }
    });

    revenueTrend.push({ period: label, revenue: rev, renewals, newMembers });
    const retentionRate =
      allClients.length > 0 ? Math.min(100, Math.round((activeInMonth / allClients.length) * 1000) / 10) : 0;
    retentionTrend.push({
      month: monthNames[d.getMonth()],
      rate: retentionRate,
      activeCount: activeInMonth,
    });
  }

  const prevMonthRev = revenueTrend[4]?.revenue || 0;
  const revenueChangePercent =
    prevMonthRev > 0
      ? Math.round(((monthlyRevenue - prevMonthRev) / prevMonthRev) * 1000) / 10
      : monthlyRevenue > 0
      ? 100
      : 0;

  return {
    totalActiveMembers: activeMembers.length,
    expiringWithin7Days: expiringSoon.length,
    monthlyRevenue,
    revenueChangePercent,
    staffOnDutyToday: {
      trainersOnDuty: trainersOnDuty || totalTrainers,
      labourOnDuty: labourOnDuty || totalLabour,
      totalOnDuty: (trainersOnDuty || totalTrainers) + (labourOnDuty || totalLabour),
      totalStaff: totalTrainers + totalLabour,
    },
    membershipBreakdown: {
      active: activeMembers.length,
      expiringSoon: expiringSoon.length,
      expired: expiredCount,
      frozen: frozenCount,
    },
    revenueTrend,
    retentionTrend,
    recentActivities: activities,
  };
}

// --- DATABASE STATUS TELEMETRY ---
export async function getDatabaseStatus() {
  await connectToDatabase();
  const isConnected = mongoose.connection.readyState === 1;

  if (!isConnected) {
    return {
      connected: false,
      provider: "MongoDB",
      status: "Disconnected",
      database: "muscle_repair_db",
      counts: { clients: 0, trainers: 0, labour: 0, packages: 0, tickets: 0, logs: 0, users: 0 },
    };
  }

  await ensureDbInitialized();

  const [clients, trainers, labour, packages, tickets, logs, users] = await Promise.all([
    ClientModel.countDocuments(),
    TrainerModel.countDocuments(),
    LabourModel.countDocuments(),
    PackageModel.countDocuments(),
    MaintenanceTicketModel.countDocuments(),
    ReminderLogModel.countDocuments(),
    UserModel.countDocuments(),
  ]);

  return {
    connected: true,
    provider: "MongoDB (Native Mongoose)",
    status: "Connected & Synchronized",
    database: mongoose.connection.name || "muscle_repair_db",
    counts: {
      clients,
      trainers,
      labour,
      packages,
      tickets,
      logs,
      users,
    },
  };
}

// --- CLEAR ALL CLIENTS ---
export async function clearAllClientsFromDb(): Promise<{ deletedCount: number }> {
  await connectToDatabase();
  console.log("🧹 [MONGODB] Wiping all demo clients from MongoDB...");

  const res = await ClientModel.deleteMany({});
  await ReminderLogModel.deleteMany({});
  await TrainerModel.updateMany({}, { $set: { assignedClientsCount: 0, assignedClientIds: [] } });
  await CounterModel.findOneAndUpdate(
    { name: "global_counters" },
    { $set: { clientSeq: 0, receiptSeq: 0 } },
    { upsert: true }
  );

  await addActivityInDb({
    title: "Client Directory Cleared",
    description: `All client details removed from database (${res.deletedCount || 0} records wiped). Clean slate for real clients.`,
    type: "SYSTEM",
    actor: "Admin",
    badgeColor: "amber",
  });

  console.log(`✅ [MONGODB] Cleared ${res.deletedCount || 0} clients. Database is ready for new real clients.`);
  return { deletedCount: res.deletedCount || 0 };
}

// --- RE-SEED MONGODB DATA ---
export async function resetDatabaseData() {
  await connectToDatabase();
  console.log("🔄 [MONGODB] Resetting collections with clean client directory...");

  await Promise.all([
    ClientModel.deleteMany({}),
    TrainerModel.deleteMany({}),
    LabourModel.deleteMany({}),
    PackageModel.deleteMany({}),
    MaintenanceTicketModel.deleteMany({}),
    AttendanceModel.deleteMany({}),
    ReminderLogModel.deleteMany({}),
    ActivityModel.deleteMany({}),
    CounterModel.deleteMany({}),
  ]);

  await Promise.all([
    TrainerModel.insertMany(initialTrainers),
    LabourModel.insertMany(initialLabourStaff),
    PackageModel.insertMany(initialPackages),
    MaintenanceTicketModel.insertMany(initialMaintenanceTickets),
    AttendanceModel.insertMany(initialAttendance),
    ActivityModel.insertMany(initialActivities),
    CounterModel.create({ name: "global_counters", clientSeq: 0, receiptSeq: 0, ticketSeq: 45 }),
  ]);

  await ensureBootstrapUsers();

  console.log("✅ [MONGODB] Database reset complete with clean client directory!");
  return getDatabaseStatus();
}
