import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const VALID_METHODS = ["UPI", "CASH", "CARD", "BANK_TRANSFER"];

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const { packageId, paymentMethod, amountPaid, notes } = body;

    if (!packageId || !paymentMethod || amountPaid === undefined) {
      return NextResponse.json({ error: "Missing required renewal fields" }, { status: 400 });
    }

    if (!VALID_METHODS.includes(paymentMethod)) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
    }

    const numericAmount = Number(amountPaid);
    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
      return NextResponse.json({ error: "Renewal amount must be a valid non-negative number" }, { status: 400 });
    }

    const store = getStore();
    const renewed = await store.renewClient(params.id, packageId, paymentMethod, numericAmount, notes);
    if (!renewed) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(renewed);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
