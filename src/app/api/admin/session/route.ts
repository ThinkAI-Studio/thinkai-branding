import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SEC,
  createAdminSessionValue,
  getAdminAuthMode,
  isAdminAuthorized,
  verifyAdminToken,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const FAIL_WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILS_PER_WINDOW = 10;
// shortcut: in-memory brute-force limiter resets per serverless instance until Phase 2B Go gateway
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) return false;
  return entry.count >= MAX_FAILS_PER_WINDOW;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + FAIL_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json(
    {
      mode: getAdminAuthMode(),
      authenticated: isAdminAuthorized(req),
    },
    { status: 200, headers: { "cache-control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const mode = getAdminAuthMode();
  if (mode === "locked") {
    return NextResponse.json(
      { error: "Admin console is disabled in this environment." },
      { status: 403 }
    );
  }

  if (mode === "local-dev") {
    return NextResponse.json({ authenticated: true, mode }, { status: 200 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token : "";
  if (!token || !verifyAdminToken(token)) {
    recordFailure(ip);
    return NextResponse.json({ error: "Invalid admin passkey." }, { status: 401 });
  }

  failedAttempts.delete(ip);
  const sessionVal = createAdminSessionValue();
  if (!sessionVal) {
    return NextResponse.json({ error: "Admin session unavailable." }, { status: 500 });
  }

  const isHttps =
    req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";

  const res = NextResponse.json({ authenticated: true, mode }, { status: 200 });
  res.cookies.set(ADMIN_SESSION_COOKIE, sessionVal, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SEC,
    secure: isHttps,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false }, { status: 200 });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
