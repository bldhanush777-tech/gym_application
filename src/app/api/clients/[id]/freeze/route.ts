import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const { action, reason } = body;
    const store = getStore();

    if (action === "FREEZE") {
      const frozen = await store.freezeClient(params.id, reason);
      if (!frozen) return NextResponse.json({ error: "Client not found" }, { status: 404 });
      return NextResponse.json(frozen);
    } else if (action === "UNFREEZE") {
      const unfrozen = await store.unfreezeClient(params.id);
      if (!unfrozen) return NextResponse.json({ error: "Client not found or not frozen" }, { status: 404 });
      return NextResponse.json(unfrozen);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
