import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const store = getStore();
    const tickets = await store.getMaintenanceTickets();
    return NextResponse.json(tickets);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    if (!body.equipmentName || !body.issueDescription) {
      return NextResponse.json(
        { error: "Equipment name and issue description are required." },
        { status: 400 }
      );
    }
    const store = getStore();
    const ticket = await store.createMaintenanceTicket(body);
    return NextResponse.json(ticket, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
