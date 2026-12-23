import { NextResponse } from "next/server";
import { getDatabaseStatus } from "@/lib/db/mongoDbService";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const status = await getDatabaseStatus();
    return NextResponse.json(status);
  } catch (error: any) {
    return NextResponse.json(
      {
        connected: false,
        error: error.message,
        provider: "MongoDB",
      },
      { status: 500 }
    );
  }
}
