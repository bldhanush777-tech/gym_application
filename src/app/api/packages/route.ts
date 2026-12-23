import { NextResponse } from "next/server";
import { getStore } from "@/lib/db/store";
import { requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "RECEPTIONIST", "CUSTOMER"]);
  if (auth.error) return auth.error;

  try {
    const store = getStore();
    const packages = await store.getPackages();
    return NextResponse.json(packages);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    if (!body.name || Number(body.durationDays) <= 0 || Number(body.price) < 0) {
      return NextResponse.json(
        { error: "Package name, positive duration, and valid price are required." },
        { status: 400 }
      );
    }
    const store = getStore();
    const newPkg = await store.createPackage(body);
    return NextResponse.json(newPkg, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
