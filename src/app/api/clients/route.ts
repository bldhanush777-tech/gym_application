import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;

    const store = getStore();
    const clients = await store.getClients({ status, search });
    return NextResponse.json(clients);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\s+/g, " ").trim() : "";
    const digitsOnly = phone.replace(/\D/g, "");

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Member full name is required (min 2 chars)." }, { status: 400 });
    }
    if (digitsOnly.length < 10) {
      return NextResponse.json({ error: "Valid 10-digit phone number is required." }, { status: 400 });
    }
    if (body.totalAmountPaid !== undefined && Number(body.totalAmountPaid) < 0) {
      return NextResponse.json({ error: "Paid amount cannot be negative." }, { status: 400 });
    }

    const store = getStore();
    const newClient = await store.createClient({
      ...body,
      name,
      phone,
    });
    return NextResponse.json(newClient, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE() {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const store = getStore();
    const result = await store.clearAllClients();
    return NextResponse.json({
      success: true,
      message: `Removed ${result.deletedCount} client details. Client directory is now clean.`,
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
