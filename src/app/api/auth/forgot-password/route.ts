import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ensureDbInitialized } from "@/lib/db/mongoDbService";
import { UserModel } from "@/lib/db/models";
import { generateResetToken } from "@/lib/auth/password";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureDbInitialized();
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }

    const user: any = await UserModel.findOne({ email });
    const genericResponse: Record<string, any> = {
      success: true,
      message: "If an account exists for that email, a password reset link has been issued.",
    };

    if (!user) {
      return NextResponse.json(genericResponse);
    }

    const { rawToken, tokenHash } = generateResetToken();
    user.resetTokenHash = tokenHash;
    user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (smtpUser && smtpPass && smtpPass !== "mock-password") {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || "smtp.gmail.com",
          port: Number(process.env.SMTP_PORT) || 587,
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });
        await transporter.sendMail({
          from: `"Muscle Repair Security" <${smtpUser}>`,
          to: user.email,
          subject: "Reset your Muscle Repair Password",
          html: `
            <div style="font-family: sans-serif; background: #090B0E; color: #fff; padding: 24px;">
              <h2 style="color: #E5FF00;">Password Reset Request</h2>
              <p>Hi ${user.name},</p>
              <p>Click the link below to reset your Muscle Repair password. This link expires in 15 minutes.</p>
              <p><a href="${resetUrl}" style="color: #E5FF00;">Reset Password</a></p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error("Failed to dispatch password reset email:", mailErr);
      }
    } else {
      console.log(`[DEV PASSWORD RESET LINK] For ${user.email}: ${resetUrl}`);
      if (process.env.NODE_ENV !== "production") {
        genericResponse.devResetUrl = `/reset-password?token=${rawToken}`;
      }
    }

    return NextResponse.json(genericResponse);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
