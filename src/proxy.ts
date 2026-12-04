import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAdminAuthMode, isAdminAuthorized } from "@/lib/admin-auth";

const SECURITY_HEADERS = {
  "x-robots-tag": "noindex, nofollow",
  "cache-control": "no-store",
} as const;

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const mode = getAdminAuthMode();

  if (mode === "locked") {
    return new NextResponse("Not Found", {
      status: 404,
      headers: SECURITY_HEADERS,
    });
  }

  const authorized = isAdminAuthorized(request);

  if (pathname === "/admin/login") {
    if (mode === "local-dev" || authorized) {
      return NextResponse.redirect(new URL("/admin", request.url), { status: 307 });
    }
    return NextResponse.next({ headers: SECURITY_HEADERS });
  }

  if (authorized) {
    return NextResponse.next({ headers: SECURITY_HEADERS });
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl, { status: 307 });
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
