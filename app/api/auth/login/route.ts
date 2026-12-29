import { NextResponse } from "next/server";
import { demoAdminPassword } from "@/lib/admin-auth";
import { loginSchema } from "@/lib/admin-schemas";
import { jsonError, readJson } from "@/lib/http";
import { hashPassword, secretsEqual, verifyPassword } from "@/lib/password";
import { attachStaffSession } from "@/lib/session-cookies";
import { applyPasswordHash, findStaffByEmail } from "@/lib/staff-data";
import { isAccountRole, matchesLoginRole, postLoginPath } from "@/lib/staff-roles";
import { superAdminPasswordMatches } from "@/lib/super-admin-account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = await readJson(request, loginSchema);
  if ("error" in parsed) return parsed.error;
  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password.trim();
  const { role } = parsed.data;
  const user = await findStaffByEmail(email);
  if (!user || !isAccountRole(user.role) || !matchesLoginRole(role, user.role)) {
    return jsonError("Unknown account", 403);
  }
  const hashedOk = verifyPassword(password, user.passwordHash);
  const demoOk =
    !user.passwordHash &&
    secretsEqual(password, demoAdminPassword()) &&
    (user.email === "superadmin@example.com" || user.email === "admin@example.com");
  const envOk = user.role === "SUPER_ADMIN" && superAdminPasswordMatches(user.email, password);
  if (!hashedOk && !demoOk && !envOk) {
    return jsonError("Invalid credentials", 401);
  }
  if (envOk && !hashedOk) {
    await applyPasswordHash(user.email, hashPassword(password));
  }
  const response = NextResponse.json(
    {
      ok: true,
      email: user.email,
      role: user.role,
      staffStatus: user.staffStatus,
      redirect: postLoginPath(user.role, user.staffStatus),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  return attachStaffSession(response, {
    email: user.email,
    role: user.role,
    status: user.staffStatus,
  });
}
