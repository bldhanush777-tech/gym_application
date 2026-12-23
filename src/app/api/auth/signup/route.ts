import { NextResponse } from "next/server";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";
import { ClientModel, UserModel } from "@/lib/db/models";
import { hashPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/token";
import { attachSessionCookie } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    await ensureDbInitialized();
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Attempt to auto-link if the front desk has already enrolled this member
    const matchedClient: any = await ClientModel.findOne({
      $or: [
        { email },
        ...(phone ? [{ phone }] : []),
      ],
    }).lean();

    const userId = `usr-${Date.now()}`;
    const linkedClientId = matchedClient ? matchedClient.id || matchedClient._id.toString() : undefined;

    // Public signups are strictly assigned CUSTOMER role (RBAC enforcement)
    const created = await UserModel.create({
      id: userId,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      role: "CUSTOMER",
      linkedClientId,
      isActive: true,
      lastLoginAt: new Date(),
    });

    const token = await signSessionToken({
      sub: created.id || created._id.toString(),
      email: created.email,
      name: created.name,
      role: "CUSTOMER",
      linkedClientId,
    });

    const response = NextResponse.json(
      {
        user: {
          id: created.id || created._id.toString(),
          name: created.name,
          email: created.email,
          phone: created.phone || "",
          role: "CUSTOMER",
          linkedClientId,
          avatar: "🏋️",
        },
      },
      { status: 201 }
    );

    attachSessionCookie(response, token);
    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Signup failed." },
      { status: 500 }
    );
  }
}
