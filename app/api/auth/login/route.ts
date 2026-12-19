import { NextResponse } from "next/server";
import { demoAdminPassword, setStaffSession } from "@/lib/admin-auth";
import { loginSchema } from "@/lib/admin-schemas";
import { findStaffByEmail } from "@/lib/staff-data";
import { jsonError, readJson } from "@/lib/http";
import { verifyPassword } from "@/lib/password";
import { isAccountRole, matchesLoginRole, postLoginPath } from "@/lib/staff-roles";
import { superAdminEmail, superAdminPassword } from "@/lib/super-admin-account";

export async function POST(request: Request) {
  const parsed = await readJson(request, loginSchema);
  if ("error" in parsed) return parsed.error;
  const { email, password, role } = parsed.data;
  const user = await findStaffByEmail(email.toLowerCase());
  if (!user || !isAccountRole(user.role) || !matchesLoginRole(role, user.role)) {
    return jsonError("Unknown account", 403);
  }
  const hashedOk = verifyPassword(password, user.passwordHash);
  const demoOk =
    (!user.passwordHash &&
      password === demoAdminPassword() &&
      (user.email === "superadmin@example.com" || user.email === "admin@example.com")) ||
    (user.role === "SUPER_ADMIN" &&
      user.email === superAdminEmail() &&
      password === superAdminPassword());
  if (!hashedOk && !demoOk) {
    return jsonError("Invalid credentials", 401);
  }
  await setStaffSession(user.email, user.role, user.staffStatus);
  return NextResponse.json({
    ok: true,
    email: user.email,
    role: user.role,
    staffStatus: user.staffStatus,
    redirect: postLoginPath(user.role, user.staffStatus),
  });
}
