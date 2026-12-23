import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UserRole, UserSession } from "@/types";
import { connectToDatabase } from "@/lib/db/connect";
import { UserModel } from "@/lib/db/models";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from "./token";

function avatarForRole(role: UserRole): string {
  if (role === "ADMIN") return "👑";
  if (role === "RECEPTIONIST") return "📋";
  return "🏋️";
}

/**
 * Reads and validates the active HTTP-only session cookie against MongoDB.
 */
export async function getServerSession(): Promise<UserSession | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = await verifySessionToken(token);
    if (!payload) return null;

    await connectToDatabase();
    const user: any = await UserModel.findOne({
      $or: [{ id: payload.sub }, { email: payload.email }],
    }).lean();

    if (!user || user.isActive === false) {
      return null;
    }

    const role = user.role as UserRole;
    return {
      id: user.id || user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role,
      linkedClientId: user.linkedClientId || undefined,
      avatar: avatarForRole(role),
    };
  } catch {
    return null;
  }
}

/**
 * Enforces authentication and optional role-based access control on API routes.
 */
export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<{ session: UserSession; error?: never } | { session?: never; error: NextResponse }> {
  const session = await getServerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      error: NextResponse.json(
        { error: `Forbidden: ${session.role} role lacks permission for this action.` },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
