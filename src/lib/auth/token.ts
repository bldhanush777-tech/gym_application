import { UserRole } from "@/types";

export const SESSION_COOKIE_NAME = "mr_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  linkedClientId?: string;
  iat: number;
  exp: number;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be configured with at least 16 characters in production.");
    }
    return "dev_only_fallback_secret_muscle_repair_2026";
  }
  return secret;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecodeToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(usage: KeyUsage[]): Promise<CryptoKey> {
  const secretBytes = new TextEncoder().encode(getAuthSecret());
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

/**
 * Signs a session payload into a compact HMAC-SHA256 JWT-style token.
 * Works across both Node.js API routes and Next.js Edge middleware.
 */
export async function signSessionToken(
  payload: Omit<SessionTokenPayload, "iat" | "exp">
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SessionTokenPayload = {
    ...payload,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  const headerPart = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadPart = base64UrlEncode(JSON.stringify(fullPayload));
  const dataToSign = `${headerPart}.${payloadPart}`;

  const key = await getHmacKey(["sign"]);
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(dataToSign)
  );
  const signaturePart = base64UrlEncode(new Uint8Array(signatureBuffer));

  return `${dataToSign}.${signaturePart}`;
}

/**
 * Verifies signature and expiration of a session token.
 */
export async function verifySessionToken(token: string | undefined | null): Promise<SessionTokenPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) return null;

  try {
    const key = await getHmacKey(["verify"]);
    const sigBytes = base64UrlDecodeToBytes(signaturePart);
    const dataBytes = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      dataBytes
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlDecodeToBytes(payloadPart));
    const parsed = JSON.parse(payloadJson) as SessionTokenPayload;

    const now = Math.floor(Date.now() / 1000);
    if (!parsed.exp || parsed.exp < now || !parsed.sub || !parsed.role) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
