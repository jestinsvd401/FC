import { cookies } from "next/headers";
import { jsonError } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";
import { isAccountRole, isDeskAdminRole, isStaffRole } from "@/lib/staff-roles";

export const ADMIN_COOKIE = "mh_role";
export const ADMIN_EMAIL_COOKIE = "mh_email";
export const STAFF_STATUS_COOKIE = "mh_status";

export function demoAdminPassword() {
  return process.env.ADMIN_DEMO_PASSWORD ?? "helpdesk-admin";
}

export async function getSession() {
  const jar = await cookies();
  const email = jar.get(ADMIN_EMAIL_COOKIE)?.value ?? null;
  let role = jar.get(ADMIN_COOKIE)?.value ?? null;
  let status = jar.get(STAFF_STATUS_COOKIE)?.value ?? null;
  if (email) {
    const user = await findStaffByEmail(email);
    if (user) {
      role = user.role;
      status = user.staffStatus;
      if (
        jar.get(ADMIN_COOKIE)?.value !== role ||
        jar.get(STAFF_STATUS_COOKIE)?.value !== status
      ) {
        const options = cookieOptions();
        jar.set(ADMIN_COOKIE, role, options);
        jar.set(ADMIN_EMAIL_COOKIE, email, options);
        jar.set(STAFF_STATUS_COOKIE, status, options);
      }
    }
  }
  return { role, email, status };
}

export async function getAdminRole() {
  const session = await getSession();
  return session.role;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 8,
  };
}

export async function setStaffSession(email: string, role: string, status: string) {
  const jar = await cookies();
  const options = cookieOptions();
  jar.set(ADMIN_COOKIE, role, options);
  jar.set(ADMIN_EMAIL_COOKIE, email, options);
  jar.set(STAFF_STATUS_COOKIE, status, options);
}

export async function setAdminSession(email: string) {
  await setStaffSession(email, "ADMIN", "ADMITTED");
}

export async function clearAdminSession() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  jar.delete(ADMIN_EMAIL_COOKIE);
  jar.delete(STAFF_STATUS_COOKIE);
}

export async function requireStaff() {
  const session = await getSession();
  if (!isStaffRole(session.role)) {
    return jsonError("Staff only", 401);
  }
  return null;
}

export async function requireAccount() {
  const session = await getSession();
  if (!isAccountRole(session.role)) {
    return jsonError("Sign in required", 401);
  }
  return null;
}

export async function requireAdmittedStaff() {
  const session = await getSession();
  if (!isStaffRole(session.role)) {
    return jsonError("Staff only", 401);
  }
  if (session.status !== "ADMITTED") {
    return jsonError("Awaiting admission", 403);
  }
  return null;
}

export async function requireRegisteredStaff() {
  const session = await getSession();
  if (
    (session.role !== "LANGUAGE_STAFF" &&
      session.role !== "SUPER_ADMIN" &&
      session.role !== "ADMIN") ||
    session.status !== "ADMITTED"
  ) {
    return jsonError("Registered staff only", 403);
  }
  return null;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!isDeskAdminRole(session.role) || session.status !== "ADMITTED") {
    return jsonError("Admin only", 401);
  }
  return null;
}

export async function requireSuperAdmin() {
  const session = await getSession();
  if (session.role !== "SUPER_ADMIN" || session.status !== "ADMITTED") {
    return jsonError("Super admin only", 403);
  }
  return null;
}
