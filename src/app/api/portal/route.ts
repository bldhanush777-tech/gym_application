import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { ensureDbInitialized, getPackagesFromDb } from "@/lib/db/mongoDbService";
import { ClientModel } from "@/lib/db/models";
import { getDaysRemaining } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST", "CUSTOMER"]);
  if (auth.error) return auth.error;

  try {
    await ensureDbInitialized();
    const { session } = auth;

    const queryOr: any[] = [{ email: session.email }];
    if (session.linkedClientId) {
      queryOr.push({ id: session.linkedClientId });
    }
    if (session.phone) {
      queryOr.push({ phone: session.phone });
    }

    const membership: any = await ClientModel.findOne({ $or: queryOr }).lean();
    if (membership) {
      if (!membership.id && membership._id) {
        membership.id = membership._id.toString();
      }
      if (membership.status !== "FROZEN") {
        const days = getDaysRemaining(membership.endDate);
        membership.status = days < 0 ? "EXPIRED" : days <= 7 ? "EXPIRING_SOON" : "ACTIVE";
      }
    }

    const packages = await getPackagesFromDb();

    return NextResponse.json({
      user: session,
      membership: membership || null,
      packages: packages.filter((p) => p.isActive),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
