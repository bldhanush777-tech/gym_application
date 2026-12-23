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
    const { amount, method, notes } = body;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !VALID_METHODS.includes(method)) {
      return NextResponse.json(
        { error: "Positive amount and valid payment method are required" },
        { status: 400 }
      );
    }

    const store = getStore();
    const client = await store.addPayment(params.id, numericAmount, method, notes);
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(client);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
