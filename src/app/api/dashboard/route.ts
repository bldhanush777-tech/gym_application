import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { initializeCronScheduler } from "@/lib/cron/expiryEngine";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    initializeCronScheduler();
    const store = getStore();
    const metrics = await store.getDashboardMetrics();
    return NextResponse.json(metrics);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
