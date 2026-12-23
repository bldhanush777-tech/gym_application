import { NextResponse } from "next/server";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";
import { UserModel } from "@/lib/db/models";
import { verifyPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/token";
import { attachSessionCookie } from "@/lib/auth/session";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureDbInitialized();
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user: any = await UserModel.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.isActive === false) {
      return NextResponse.json(
        { error: "Account is deactivated. Contact your gym administrator." },
        { status: 403 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const role = user.role as UserRole;
    const userId = user.id || user._id.toString();

    const token = await signSessionToken({
      sub: userId,
      email: user.email,
      name: user.name,
      role,
      linkedClientId: user.linkedClientId || undefined,
    });

    const response = NextResponse.json({
      user: {
        id: userId,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        role,
        linkedClientId: user.linkedClientId || undefined,
        avatar: role === "ADMIN" ? "👑" : role === "RECEPTIONIST" ? "📋" : "🏋️",
      },
    });

    attachSessionCookie(response, token);
    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Authentication failed." },
      { status: 500 }
    );
  }
}
