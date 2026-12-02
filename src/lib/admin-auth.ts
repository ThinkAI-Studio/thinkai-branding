import crypto from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * Optional Bearer token guard for /api/* admin mutations.
 * shortcut: When ADMIN_API_TOKEN is unset (local preview/test mode), allows unauthenticated local admin access.
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_API_TOKEN?.trim();
  if (!expected) return true;

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || token.length !== expected.length) return false;

  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
