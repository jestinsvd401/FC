import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { findStaffByEmail } from "@/lib/staff-data";
import { isAccountRole, isDeskAdminRole, isStaffRole } from "@/lib/staff-roles";

export const runtime = "nodejs";

const PUBLIC_STAFF = new Set([
  "/staff",
  "/staff/login",
  "/staff/register",
  "/staff/forgot",
  "/staff/reset",
]);

function applySession(
  response: NextResponse,
  session: { email: string; role: string; status: string },
) {
  response.cookies.set("mh_role", session.role, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  response.cookies.set("mh_email", session.email, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  response.cookies.set("mh_status", session.status, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const email = request.cookies.get("mh_email")?.value ?? null;
  let role = request.cookies.get("mh_role")?.value ?? null;
  let status = request.cookies.get("mh_status")?.value ?? null;
  if (email) {
    const user = await findStaffByEmail(email);
    if (user) {
      role = user.role;
      status = user.staffStatus;
    }
  }

  const sync = (response: NextResponse) => {
    if (email && role && status) return applySession(response, { email, role, status });
    return response;
  };

  if (pathname.startsWith("/account")) {
    if (!isAccountRole(role)) {
      const login = new URL("/staff/login", request.url);
      login.searchParams.set("role", "WORKER");
      login.searchParams.set("from", pathname);
      return sync(NextResponse.redirect(login));
    }
    if (role === "SUPER_ADMIN") {
      return sync(NextResponse.redirect(new URL("/staff/super", request.url)));
    }
    if (role === "ADMIN") {
      return sync(
        NextResponse.redirect(
          new URL(status === "ADMITTED" ? "/admin/dashboard" : "/staff/pending", request.url),
        ),
      );
    }
    if (role === "LANGUAGE_STAFF") {
      return sync(NextResponse.redirect(new URL(status === "ADMITTED" ? "/staff/desk" : "/staff/pending", request.url)));
    }
    if (status !== "ADMITTED") {
      return sync(NextResponse.redirect(new URL("/staff/pending", request.url)));
    }
    return sync(NextResponse.next());
  }

  if (pathname.startsWith("/staff")) {
    if (PUBLIC_STAFF.has(pathname)) {
      return sync(NextResponse.next());
    }
    if (role === "WORKER") {
      if (pathname === "/staff/pending") return sync(NextResponse.next());
      if (status !== "ADMITTED") {
        return sync(NextResponse.redirect(new URL("/staff/pending", request.url)));
      }
      if (pathname === "/staff/profile") return sync(NextResponse.next());
      return sync(NextResponse.redirect(new URL("/account", request.url)));
    }
    if (!isStaffRole(role)) {
      const login = new URL("/staff/login", request.url);
      login.searchParams.set("from", pathname);
      return sync(NextResponse.redirect(login));
    }
    if (pathname.startsWith("/staff/super") && role !== "SUPER_ADMIN") {
      return sync(NextResponse.redirect(new URL(postLoginFallback(role, status), request.url)));
    }
    if (pathname.startsWith("/staff/desk") && role === "ADMIN" && status !== "ADMITTED") {
      return sync(NextResponse.redirect(new URL("/staff/pending", request.url)));
    }
    if (
      status !== "ADMITTED" &&
      pathname !== "/staff/pending" &&
      (pathname.startsWith("/staff/desk") ||
        pathname.startsWith("/staff/profile") ||
        pathname === "/staff")
    ) {
      return sync(NextResponse.redirect(new URL("/staff/pending", request.url)));
    }
    return sync(NextResponse.next());
  }

  if (!pathname.startsWith("/admin")) {
    return sync(NextResponse.next());
  }
  if (pathname.startsWith("/admin/login")) {
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("role", "ADMIN");
    return sync(NextResponse.redirect(login));
  }
  if (pathname.startsWith("/admin/users") && role !== "SUPER_ADMIN") {
    return sync(NextResponse.redirect(new URL("/admin/dashboard", request.url)));
  }
  if (!isDeskAdminRole(role) || status !== "ADMITTED") {
    if (isAccountRole(role) && status && status !== "ADMITTED") {
      return sync(NextResponse.redirect(new URL("/staff/pending", request.url)));
    }
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("from", pathname);
    login.searchParams.set("role", role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN");
    return sync(NextResponse.redirect(login));
  }
  return sync(NextResponse.next());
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
