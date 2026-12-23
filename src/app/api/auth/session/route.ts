import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDbInitialized();
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }
    return NextResponse.json(session);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
