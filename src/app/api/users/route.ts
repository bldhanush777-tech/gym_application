import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";
import { UserModel } from "@/lib/db/models";
import { hashPassword } from "@/lib/auth/password";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  await ensureDbInitialized();
  const users = await UserModel.find({}, { passwordHash: 0, resetTokenHash: 0, resetTokenExpiresAt: 0 })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(
    users.map((u: any) => ({
      id: u.id || u._id.toString(),
      name: u.name,
      email: u.email,
      phone: u.phone || "",
      role: u.role,
      isActive: u.isActive !== false,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    }))
  );
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    await ensureDbInitialized();
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role: UserRole =
      body.role === "ADMIN" || body.role === "RECEPTIONIST" || body.role === "CUSTOMER"
        ? body.role
        : "RECEPTIONIST";

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 8 chars) are required." },
        { status: 400 }
      );
    }

    const exists = await UserModel.findOne({ email }).lean();
    if (exists) {
      return NextResponse.json({ error: "User with this email already exists." }, { status: 409 });
    }

    const created: any = await UserModel.create({
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      role,
      isActive: true,
    });

    return NextResponse.json(
      {
        id: created.id || created._id.toString(),
        name: created.name,
        email: created.email,
        phone: created.phone,
        role: created.role,
        isActive: created.isActive,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    await ensureDbInitialized();
    const body = await request.json();
    const { userId, role, isActive } = body;
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const updates: Record<string, any> = {};
    if (role === "ADMIN" || role === "RECEPTIONIST" || role === "CUSTOMER") {
      updates.role = role;
    }
    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    const updated: any = await UserModel.findOneAndUpdate(
      { $or: [{ id: userId }, { email: userId }] },
      { $set: updates },
      { new: true, projection: { passwordHash: 0, resetTokenHash: 0, resetTokenExpiresAt: 0 } }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: updated.id || updated._id.toString(),
      name: updated.name,
      email: updated.email,
      role: updated.role,
      isActive: updated.isActive,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
