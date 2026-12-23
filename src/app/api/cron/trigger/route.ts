import { NextResponse } from "next/server";
import { runExpiryEngineScan } from "@/lib/cron/expiryEngine";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const store = getStore();
    const logs = await store.getReminderLogs();
    return NextResponse.json({
      status: "ACTIVE",
      schedule: "Daily 9:00 AM IST (Asia/Kolkata) + Midnight Overdue Check",
      recentLogs: logs.slice(0, 10),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  // Allow automated cron runner header OR authenticated ADMIN
  const cronSecret = request.headers.get("x-cron-secret");
  const expectedSecret = process.env.AUTH_SECRET;
  const hasValidCronSecret = Boolean(expectedSecret && cronSecret === expectedSecret);

  if (!hasValidCronSecret) {
    const auth = await requireAuth(["ADMIN"]);
    if (auth.error) return auth.error;
  }

  try {
    const result = await runExpiryEngineScan();
    return NextResponse.json({
      success: true,
      message: "Manual Expiry Engine scan executed successfully",
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
