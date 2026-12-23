import {
  getClientsFromDb,
  getClientByIdFromDb,
  createClientInDb,
  updateClientInDb,
  deleteClientInDb,
  renewClientInDb,
  freezeClientInDb,
  unfreezeClientInDb,
  addPaymentInDb,
  getPackagesFromDb,
  createPackageInDb,
  updatePackageInDb,
  deletePackageInDb,
  getTrainersFromDb,
  createTrainerInDb,
  updateTrainerInDb,
  deleteTrainerInDb,
  getLabourStaffFromDb,
  createLabourStaffInDb,
  updateLabourStaffInDb,
  deleteLabourStaffInDb,
  addSalaryAdjustmentInDb,
  getAttendanceFromDb,
  saveBulkAttendanceInDb,
  getMaintenanceTicketsFromDb,
  createMaintenanceTicketInDb,
  updateMaintenanceTicketInDb,
  getReminderLogsFromDb,
  addReminderLogInDb,
  getActivitiesFromDb,
  addActivityInDb,
  getDashboardMetricsFromDb,
  resetDatabaseData,
  getDatabaseStatus,
  clearAllClientsFromDb,
} from "./mongoDbService";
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

export class MuscleRepairStore {
  // --- CLIENT OPERATIONS ---
  public async getClients(options?: { status?: string; search?: string }): Promise<ClientMember[]> {
    return getClientsFromDb(options);
  }

  public async getClientById(id: string): Promise<ClientMember | null> {
    return getClientByIdFromDb(id);
  }

  public async createClient(payload: Partial<ClientMember>): Promise<ClientMember> {
    return createClientInDb(payload);
  }

  public async updateClient(id: string, payload: Partial<ClientMember>): Promise<ClientMember | null> {
    return updateClientInDb(id, payload);
  }

  public async deleteClient(id: string): Promise<boolean> {
    return deleteClientInDb(id);
  }

  public async clearAllClients(): Promise<{ deletedCount: number }> {
    return clearAllClientsFromDb();
  }

  public async renewClient(
    id: string,
    packageId: string,
    paymentMethod: PaymentMethod,
    amountPaid: number,
    notes?: string
  ): Promise<ClientMember | null> {
    return renewClientInDb(id, packageId, paymentMethod, amountPaid, notes);
  }

  public async freezeClient(id: string, reason = "Client requested pause"): Promise<ClientMember | null> {
    return freezeClientInDb(id, reason);
  }

  public async unfreezeClient(id: string): Promise<ClientMember | null> {
    return unfreezeClientInDb(id);
  }

  public async addPayment(
    id: string,
    amount: number,
    method: PaymentMethod,
    notes?: string
  ): Promise<ClientMember | null> {
    return addPaymentInDb(id, amount, method, notes);
  }

  // --- PACKAGES ---
  public async getPackages(): Promise<PackageTier[]> {
    return getPackagesFromDb();
  }

  public async createPackage(data: Partial<PackageTier>): Promise<PackageTier> {
    return createPackageInDb(data);
  }

  public async updatePackage(id: string, data: Partial<PackageTier>): Promise<PackageTier | null> {
    return updatePackageInDb(id, data);
  }

  public async deletePackage(id: string): Promise<boolean> {
    return deletePackageInDb(id);
  }

  // --- TRAINERS ---
  public async getTrainers(): Promise<Trainer[]> {
    return getTrainersFromDb();
  }

  public async createTrainer(data: Partial<Trainer>): Promise<Trainer> {
    return createTrainerInDb(data);
  }

  public async updateTrainer(id: string, data: Partial<Trainer>): Promise<Trainer | null> {
    return updateTrainerInDb(id, data);
  }

  public async deleteTrainer(id: string): Promise<boolean> {
    return deleteTrainerInDb(id);
  }

  // --- LABOUR & FACILITY STAFF ---
  public async getLabourStaff(): Promise<LabourStaff[]> {
    return getLabourStaffFromDb();
  }

  public async createLabourStaff(data: Partial<LabourStaff>): Promise<LabourStaff> {
    return createLabourStaffInDb(data);
  }

  public async updateLabourStaff(id: string, data: Partial<LabourStaff>): Promise<LabourStaff | null> {
    return updateLabourStaffInDb(id, data);
  }

  public async deleteLabourStaff(id: string): Promise<boolean> {
    return deleteLabourStaffInDb(id);
  }

  public async addSalaryAdjustment(
    staffId: string,
    type: "ADVANCE" | "DEDUCTION" | "BONUS",
    amount: number,
    reason: string
  ): Promise<LabourStaff | null> {
    return addSalaryAdjustmentInDb(staffId, type, amount, reason);
  }

  // --- ATTENDANCE ROLL CALL ---
  public async getAttendance(date = new Date().toISOString().split("T")[0]): Promise<AttendanceRecord[]> {
    return getAttendanceFromDb(date);
  }

  public async saveBulkAttendance(
    date: string,
    records: Array<{ personnelId: string; status: RollCallStatus; notes?: string }>
  ): Promise<AttendanceRecord[]> {
    return saveBulkAttendanceInDb(date, records);
  }

  // --- MAINTENANCE TICKETS ---
  public async getMaintenanceTickets(): Promise<MaintenanceTicket[]> {
    return getMaintenanceTicketsFromDb();
  }

  public async createMaintenanceTicket(data: Partial<MaintenanceTicket>): Promise<MaintenanceTicket> {
    return createMaintenanceTicketInDb(data);
  }

  public async updateMaintenanceTicket(id: string, data: Partial<MaintenanceTicket>): Promise<MaintenanceTicket | null> {
    return updateMaintenanceTicketInDb(id, data);
  }

  // --- REMINDER LOGS ---
  public async getReminderLogs(): Promise<ReminderLog[]> {
    return getReminderLogsFromDb();
  }

  public async addReminderLog(log: Omit<ReminderLog, "id" | "sentAt">): Promise<ReminderLog> {
    return addReminderLogInDb(log);
  }

  // --- ACTIVITIES ---
  public async getActivities(): Promise<ActivityItem[]> {
    return getActivitiesFromDb();
  }

  public async addActivity(act: Omit<ActivityItem, "id" | "timestamp">): Promise<ActivityItem> {
    return addActivityInDb(act);
  }

  // --- DASHBOARD METRICS ---
  public async getDashboardMetrics(): Promise<DashboardMetrics> {
    return getDashboardMetricsFromDb();
  }

  // --- RESET SEEDED DATA IN MONGODB ---
  public async resetData() {
    return resetDatabaseData();
  }

  // --- DATABASE STATUS ---
  public async getStatus() {
    return getDatabaseStatus();
  }
}

// Singleton instance
let storeInstance: MuscleRepairStore | null = null;

export function getStore(): MuscleRepairStore {
  if (!storeInstance) {
    storeInstance = new MuscleRepairStore();
  }
  return storeInstance;
}
