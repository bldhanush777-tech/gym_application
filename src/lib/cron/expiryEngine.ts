import cron from "node-cron";
import nodemailer from "nodemailer";
import { getStore } from "../db/store";
import { getDaysRemaining, formatDate, buildWhatsAppReminderUrl } from "../utils";
import { ReminderLog } from "@/types";

let cronInitialized = false;

function getMailTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass && pass !== "mock-password") {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return {
    sendMail: async (mailOptions: any) => {
      console.log(`[MOCK EMAIL DISPATCHED] To: ${mailOptions.to} | Subject: ${mailOptions.subject}`);
      return { messageId: `mock-msg-${Date.now()}` };
    },
  };
}

export interface ExpiryScanResult {
  timestamp: string;
  scannedCount: number;
  expiring7DaysFound: number;
  remindersSent: number;
  threeDayFollowupsSent: number;
  overdueMarkedExpired: number;
  logs: ReminderLog[];
}

export async function runExpiryEngineScan(): Promise<ExpiryScanResult> {
  const store = getStore();
  const allClients = await store.getClients();
  const transporter = getMailTransporter();
  const createdLogs: ReminderLog[] = [];

  let expiring7DaysCount = 0;
  let remindersSent = 0;
  let threeDayCount = 0;
  let overdueExpiredCount = 0;

  for (const client of allClients) {
    if (client.status === "FROZEN") continue;

    const daysLeft = getDaysRemaining(client.endDate);

    // 1. EXACT 7-DAY EXPIRY DETECTION IN MONGODB
    if (daysLeft === 7 && !client.sevenDaySent) {
      expiring7DaysCount++;

      await store.updateClient(client.id, {
        status: "EXPIRING_SOON",
        sevenDaySent: true,
        lastReminderSentAt: new Date().toISOString(),
      });

      const previewMessage = `⚡ Muscle Repair Alert: Hi ${client.name}, your ${client.packageName} pass expires in 7 days on ${formatDate(client.endDate)}. Renew today to keep your streak!`;

      if (client.email) {
        try {
          await transporter.sendMail({
            from: '"Muscle Repair Gym" <alerts@musclerepairgym.com>',
            to: client.email,
            subject: `⚡ [Urgent] 7 Days Left on your Muscle Repair Membership`,
            html: `
              <div style="font-family: sans-serif; background: #090B0E; color: #fff; padding: 24px; border-radius: 8px;">
                <h2 style="color: #E5FF00;">Muscle Repair - Urgent Renewal Radar</h2>
                <p>Hi <strong>${client.name}</strong>,</p>
                <p>Your <strong>${client.packageName}</strong> membership (ID: <strong>${client.memberId}</strong>) will expire in <strong>7 days</strong> on <strong>${formatDate(client.endDate)}</strong>.</p>
                <p>Keep your momentum alive! Chaining your Quick Renew preserves all your remaining days and avoids re-registration fees.</p>
                <p style="margin-top: 24px; color: #888;">Team Muscle Repair Gym • Sector 4 Elite Gym Facility</p>
              </div>
            `,
          });
        } catch (mailErr) {
          console.error(`Email dispatch error for ${client.email}:`, mailErr);
        }
      }

      const log = await store.addReminderLog({
        memberId: client.memberId,
        memberName: client.name,
        phone: client.phone,
        email: client.email,
        channel: "BOTH",
        triggerType: "CRON_7_DAY",
        status: "DELIVERED",
        recipientContact: client.phone,
        previewMessage,
        daysRemaining: 7,
      });

      createdLogs.push(log);
      remindersSent++;

      await store.addActivity({
        title: "Automated 7-Day Alert Dispatched",
        description: `Reminder engine sent renewal warning to ${client.name} (${client.memberId}) in MongoDB.`,
        type: "REMINDER",
        actor: "Cron Engine (9:00 AM)",
        badgeColor: "amber",
      });
    }

    // 2. OPTIONAL 3-DAY FOLLOW-UP NUDGE
    else if (daysLeft === 3 && !client.threeDaySent) {
      threeDayCount++;
      await store.updateClient(client.id, {
        threeDaySent: true,
        lastReminderSentAt: new Date().toISOString(),
      });

      const previewMessage = `⚠️ Muscle Repair: Hi ${client.name}, only 3 days remain on your membership (${formatDate(client.endDate)}). Tap here to lock your renewal.`;

      const log = await store.addReminderLog({
        memberId: client.memberId,
        memberName: client.name,
        phone: client.phone,
        email: client.email,
        channel: "WHATSAPP",
        triggerType: "3_DAY_FOLLOWUP",
        status: "DELIVERED",
        recipientContact: client.phone,
        previewMessage,
        daysRemaining: 3,
      });

      createdLogs.push(log);
      remindersSent++;
    }

    // 3. OVERDUE SUBSCRIPTIONS MARKED AS EXPIRED AFTER MIDNIGHT
    else if (daysLeft < 0 && client.status !== "EXPIRED") {
      overdueExpiredCount++;
      await store.updateClient(client.id, {
        status: "EXPIRED",
        expiryDaySent: true,
      });

      await store.addActivity({
        title: "Subscription Expired",
        description: `${client.name} (${client.memberId}) marked as EXPIRED in MongoDB after midnight deadline.`,
        type: "REMINDER",
        actor: "System Midnight Job",
        badgeColor: "rose",
      });
    }
  }

  return {
    timestamp: new Date().toISOString(),
    scannedCount: allClients.length,
    expiring7DaysFound: expiring7DaysCount,
    remindersSent,
    threeDayFollowupsSent: threeDayCount,
    overdueMarkedExpired: overdueExpiredCount,
    logs: createdLogs,
  };
}

export async function sendManualClientReminder(
  clientId: string,
  channel: "WHATSAPP" | "EMAIL" | "BOTH" = "WHATSAPP"
): Promise<{ success: boolean; log: ReminderLog; whatsappUrl: string }> {
  const store = getStore();
  const client = await store.getClientById(clientId);
  if (!client) {
    throw new Error("Client not found");
  }

  const daysLeft = getDaysRemaining(client.endDate);
  const waUrl = buildWhatsAppReminderUrl(client.phone, client.name, daysLeft, formatDate(client.endDate));

  const previewMessage = `⚡ Muscle Repair Alert: Hi ${client.name}, reminder that your ${client.packageName} pass has ${daysLeft} days remaining (expires ${formatDate(client.endDate)}).`;

  const log = await store.addReminderLog({
    memberId: client.memberId,
    memberName: client.name,
    phone: client.phone,
    email: client.email,
    channel,
    triggerType: "MANUAL_RESEND",
    status: "DELIVERED",
    recipientContact: channel === "EMAIL" ? client.email : client.phone,
    previewMessage,
    daysRemaining: daysLeft,
  });

  await store.updateClient(client.id, {
    lastReminderSentAt: new Date().toISOString(),
    sevenDaySent: daysLeft <= 7 ? true : client.sevenDaySent,
  });

  await store.addActivity({
    title: "Manual Reminder Triggered",
    description: `Staff triggered manual ${channel} reminder to ${client.name} (${client.memberId}) in MongoDB.`,
    type: "REMINDER",
    actor: "Staff UI",
    badgeColor: "volt",
  });

  return { success: true, log, whatsappUrl: waUrl };
}

export function initializeCronScheduler() {
  if (cronInitialized) return;
  cronInitialized = true;

  console.log("⏱️ [CRON ENGINE] Registering 9:00 AM Asia/Kolkata Expiry Reminder background job with MongoDB...");

  cron.schedule(
    "0 9 * * *",
    async () => {
      console.log("⏰ [CRON ENGINE 9:00 AM TRIGGER] Running daily 7-Day Expiry Reminder scan on MongoDB...");
      try {
        const result = await runExpiryEngineScan();
        console.log(`✅ [CRON FINISHED] Scanned: ${result.scannedCount}, Expiring in 7 Days: ${result.expiring7DaysFound}, Sent: ${result.remindersSent}`);
      } catch (err) {
        console.error("❌ [CRON FAILED]", err);
      }
    },
    {
      timezone: process.env.CRON_TIMEZONE || "Asia/Kolkata",
    }
  );

  cron.schedule(
    "1 0 * * *",
    async () => {
      console.log("🌙 [CRON ENGINE MIDNIGHT TRIGGER] Checking overdue subscriptions to mark EXPIRED in MongoDB...");
      try {
        await runExpiryEngineScan();
      } catch (err) {
        console.error("❌ [MIDNIGHT CRON FAILED]", err);
      }
    },
    {
      timezone: process.env.CRON_TIMEZONE || "Asia/Kolkata",
    }
  );

  console.log("🚀 [CRON ENGINE] Cron scheduler active with Asia/Kolkata timezone connected to MongoDB.");
}
