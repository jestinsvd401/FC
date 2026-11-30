import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAccountRole, isDeskAdminRole, isStaffRole } from "@/lib/staff-roles";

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

  if (pathname.startsWith("/account")) {
    if (!isAccountRole(role)) {
      const login = new URL("/staff/login", request.url);
      login.searchParams.set("role", "WORKER");
      login.searchParams.set("from", pathname);
      return NextResponse.redirect(login);
    }
    if (role === "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/staff/super", request.url));
    }
    if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (role === "LANGUAGE_STAFF") {
      return NextResponse.redirect(new URL(status === "ADMITTED" ? "/staff/desk" : "/staff/pending", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/staff")) {
    if (PUBLIC_STAFF.has(pathname)) {
      return NextResponse.next();
    }
    if (role === "WORKER") {
      if (pathname === "/staff/profile") return NextResponse.next();
      return NextResponse.redirect(new URL("/account", request.url));
    }
    if (!isStaffRole(role)) {
      const login = new URL("/staff/login", request.url);
      login.searchParams.set("from", pathname);
      return NextResponse.redirect(login);
    }
    if (pathname.startsWith("/staff/super") && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL(postLoginFallback(role, status), request.url));
    }
    if (pathname.startsWith("/staff/desk") && role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (
      status !== "ADMITTED" &&
      pathname !== "/staff/pending" &&
      (pathname.startsWith("/staff/desk") ||
        pathname.startsWith("/staff/profile") ||
        pathname === "/staff")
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
  if (pathname.startsWith("/admin/users") && role !== "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }
  if (!isDeskAdminRole(role) || status !== "ADMITTED") {
    if (isStaffRole(role) && status && status !== "ADMITTED") {
      return NextResponse.redirect(new URL("/staff/pending", request.url));
    }
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("from", pathname);
    login.searchParams.set("role", role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN");
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

function postLoginFallback(role: string | null, status: string | null) {
  if (status !== "ADMITTED") return "/staff/pending";
  if (role === "LANGUAGE_STAFF") return "/staff/desk";
  if (role === "ADMIN") return "/admin/dashboard";
  return "/staff";
}

export const config = {
  matcher: ["/admin/:path*", "/staff", "/staff/:path*", "/account", "/account/:path*"],
};
