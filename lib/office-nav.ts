import type { Dictionary } from "@/types/i18n";
import { postLoginPath } from "@/lib/staff-roles";

/** Role-specific back office after sign-in. Pending applicants wait on /staff/pending. */
export function backOfficePath(role: string, status: string) {
  return postLoginPath(role, status);
}

export function officeInterfaceTitle(
  role: string,
  pathname: string,
  dictionary: Dictionary,
) {
  if (role === "SUPER_ADMIN") return dictionary.nav.interfaceSuper;
  if (role === "WORKER") return dictionary.nav.interfaceUser;
  if (pathname.startsWith("/admin")) return dictionary.nav.interfaceAdmin;
  return dictionary.nav.interfaceStaff;
}

/** Dashboard name from role, so Home still names Admin as Admin. */
export function backOfficeLabel(role: string, dictionary: Dictionary) {
  if (role === "SUPER_ADMIN") return dictionary.nav.interfaceSuper;
  if (role === "WORKER") return dictionary.nav.interfaceUser;
  if (role === "ADMIN") return dictionary.nav.interfaceAdmin;
  return dictionary.nav.interfaceStaff;
}
