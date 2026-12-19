import type { Locale } from "@/types/i18n";
import { LOCALES } from "@/types/i18n";

export const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF"] as const;
export const DESK_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;
export const REGISTER_ROLES = ["ADMIN", "LANGUAGE_STAFF", "WORKER"] as const;
export const ACCOUNT_ROLES = ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF", "WORKER"] as const;

export type StaffRoleName = (typeof STAFF_ROLES)[number];
export type RegisterRole = (typeof REGISTER_ROLES)[number];
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

export function isStaffRole(role: string | null | undefined): role is StaffRoleName {
  return STAFF_ROLES.includes(role as StaffRoleName);
}

export function isAccountRole(role: string | null | undefined): role is AccountRole {
  return ACCOUNT_ROLES.includes(role as AccountRole);
}

export function matchesLoginRole(selected: string | null | undefined, actual: string) {
  if (!isAccountRole(actual)) return false;
  if (!selected) return true;
  return selected === actual;
}

export function isDeskAdminRole(role: string | null | undefined) {
  return DESK_ADMIN_ROLES.includes(role as (typeof DESK_ADMIN_ROLES)[number]);
}

export function isLocale(value: string | null | undefined): value is Locale {
  return LOCALES.includes(value as Locale);
}

export function postLoginPath(role: string, status: string) {
  if (role === "WORKER") return "/account";
  if (status !== "ADMITTED") return "/staff/pending";
  if (role === "SUPER_ADMIN") return "/staff/super";
  if (role === "LANGUAGE_STAFF" || role === "ADMIN") return "/staff/desk";
  return "/admin/dashboard";
}
