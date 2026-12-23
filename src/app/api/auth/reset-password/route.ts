import { NextResponse } from "next/server";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";
import { UserModel } from "@/lib/db/models";
import { hashPassword, hashResetToken } from "@/lib/auth/password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureDbInitialized();
    const body = await request.json();
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body.password === "string" ? body.password : "";

    if (!token || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Valid reset token and a new password of at least 8 characters are required." },
        { status: 400 }
      );
    }

    const tokenHash = hashResetToken(token);
    const user: any = await UserModel.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Reset token is invalid or has expired." },
        { status: 400 }
      );
    }

    user.passwordHash = hashPassword(newPassword);
    user.resetTokenHash = undefined;
    user.resetTokenExpiresAt = undefined;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Password updated successfully. You can now log in.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Password reset failed." },
      { status: 500 }
    );
  }
}
