import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isDeskAdminRole, isStaffRole } from "@/lib/staff-roles";

export const runtime = "nodejs";

const PUBLIC_STAFF = new Set([
  "/staff",
  "/staff/login",
  "/staff/register",
  "/staff/forgot",
  "/staff/reset",
]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get("mh_role")?.value ?? null;
  const status = request.cookies.get("mh_status")?.value ?? null;

  if (pathname.startsWith("/staff")) {
    if (PUBLIC_STAFF.has(pathname)) {
      return NextResponse.next();
    }
    if (!isStaffRole(role)) {
      const login = new URL("/staff/login", request.url);
      login.searchParams.set("from", pathname);
      return NextResponse.redirect(login);
    }
    if (pathname.startsWith("/staff/super") && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/staff/desk", request.url));
    }
    if (
      (pathname.startsWith("/staff/desk") || pathname.startsWith("/staff/profile")) &&
      status !== "ADMITTED" &&
      pathname !== "/staff/pending"
    ) {
      return NextResponse.redirect(new URL("/staff/pending", request.url));
    }
    return NextResponse.next();
  }

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/admin/login")) {
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("role", "ADMIN");
    return NextResponse.redirect(login);
  }
  if (!isDeskAdminRole(role) || status !== "ADMITTED") {
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("from", pathname);
    login.searchParams.set("role", role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN");
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/staff", "/staff/:path*"],
};
