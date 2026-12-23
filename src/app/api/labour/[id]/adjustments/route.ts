import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const { type, amount, reason } = body;

    const numericAmount = Number(amount);
    if (
      (type !== "ADVANCE" && type !== "DEDUCTION") ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !reason
    ) {
      return NextResponse.json(
        { error: "Valid adjustment type (ADVANCE/DEDUCTION), positive amount, and reason required" },
        { status: 400 }
      );
    }

    const store = getStore();
    const updated = await store.addSalaryAdjustment(params.id, type, numericAmount, reason);
    if (!updated) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
