import type { Locale } from "@/types/i18n";
import { LOCALES } from "@/types/i18n";

export const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF"] as const;
export const DESK_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;
export const REGISTER_ROLES = ["ADMIN", "LANGUAGE_STAFF", "WORKER"] as const;
export const ACCOUNT_ROLES = ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF", "WORKER"] as const;
/** Administrator, registered staff, and user may ask Super Admin to reset a password. */
export const SUPER_ADMIN_RESET_ROLES = ["ADMIN", "LANGUAGE_STAFF", "WORKER"] as const;
/** Roles Super Admin reviews on /staff/super/people. Volunteer stays unlisted. */
export const PEOPLE_ROLES = ACCOUNT_ROLES;
export const STAFF_STATUSES = ["PENDING", "ADMITTED", "REJECTED"] as const;

export type StaffStatusName = (typeof STAFF_STATUSES)[number];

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

export function isAdmitted(status: string | null | undefined) {
  return status === "ADMITTED";
}

/** Self-register Administrator, Staff, and User start pending. Super Admin stays admitted. */
export function registrationStaffStatus(role: string): StaffStatusName {
  if (role === "SUPER_ADMIN") return "ADMITTED";
  return "PENDING";
}

export function postLoginPath(role: string, status: string) {
  if (role === "SUPER_ADMIN") return "/staff/super";
  if (status !== "ADMITTED") return "/staff/pending";
  if (role === "WORKER") return "/account";
  if (role === "LANGUAGE_STAFF" || role === "ADMIN") return "/staff/desk";
  return "/admin/dashboard";
}

export function admissionRowClass(status: string) {
  if (status === "ADMITTED") return "bg-emerald-200";
  if (status === "REJECTED") return "bg-red-200";
  return "bg-amber-200";
}

/** Admit is only for pending applications. Admitted and rejected rows hide it. */
export function canAdmitApplication(status: string) {
  return status === "PENDING";
}

/** Super Admin reviews registrations. Pending applicants cannot admit themselves. */
export function canReviewAdmissions(role: string | null | undefined) {
  return role === "SUPER_ADMIN";
}

export function canRequestSuperAdminReset(role: string | null | undefined) {
  return SUPER_ADMIN_RESET_ROLES.includes(role as (typeof SUPER_ADMIN_RESET_ROLES)[number]);
}
