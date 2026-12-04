import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "tai_admin_session";
export const ADMIN_SESSION_TTL_SEC = 60 * 60 * 12;

export type AdminAuthMode = "token" | "local-dev" | "locked";

export function getAdminAuthMode(): AdminAuthMode {
  if (process.env.ADMIN_API_TOKEN?.trim()) return "token";
  if (
    process.env.ALLOW_LOCAL_ADMIN === "1" ||
    (process.env.NODE_ENV !== "production" && process.env.VERCEL !== "1")
  ) {
    return "local-dev";
  }
  return "locked";
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminToken(candidate: string): boolean {
  if (getAdminAuthMode() !== "token") return false;
  const expected = process.env.ADMIN_API_TOKEN?.trim() ?? "";
  return timingSafeStringEqual(candidate.trim(), expected);
}

function signSessionExp(exp: number, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`tai-admin-v1:${exp}`)
    .digest("hex");
}

export function createAdminSessionValue(): string | null {
  if (getAdminAuthMode() !== "token") return null;
  const secret = process.env.ADMIN_API_TOKEN?.trim() ?? "";
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SEC;
  return `${exp}.${signSessionExp(exp, secret)}`;
}

export function verifyAdminSessionValue(value: string | undefined): boolean {
  if (getAdminAuthMode() !== "token" || !value) return false;
  const parts = value.split(".");
  if (parts.length !== 2) return false;

  const [expRaw, sig] = parts;
  const exp = Number(expRaw);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isInteger(exp) || exp <= now || exp > now + ADMIN_SESSION_TTL_SEC + 60) {
    return false;
  }

  const secret = process.env.ADMIN_API_TOKEN?.trim() ?? "";
  return timingSafeStringEqual(sig, signSessionExp(exp, secret));
}

/**
 * Fail-closed Bearer token + HMAC HttpOnly cookie guard for /admin and /api/* admin routes.
 * Production without ADMIN_API_TOKEN evaluates to "locked" (denies all requests).
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const mode = getAdminAuthMode();
  if (mode === "local-dev") return true;
  if (mode === "locked") return false;

  const authHeader = req.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (bearer && verifyAdminToken(bearer)) return true;

  const cookieVal = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionValue(cookieVal);
}
