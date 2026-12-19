import { ACCOUNT_ROLES } from "@/lib/staff-roles";
import type { Dictionary } from "@/types/i18n";

export const LOGIN_ROLES = ACCOUNT_ROLES;
export type LoginRole = (typeof LOGIN_ROLES)[number];

export function isLoginRole(role: string | null | undefined): role is LoginRole {
  return LOGIN_ROLES.includes(role as LoginRole);
}

export function loginOptions(dictionary: Dictionary) {
  return [
    {
      role: "SUPER_ADMIN" as const,
      href: "/staff/login?role=SUPER_ADMIN",
      label: dictionary.staff.superAdmin,
      hint: dictionary.staff.superAdminHint,
    },
    {
      role: "ADMIN" as const,
      href: "/staff/login?role=ADMIN",
      register: "/staff/register?role=ADMIN",
      label: dictionary.staff.administrators,
      hint: dictionary.staff.administratorsHint,
    },
    {
      role: "LANGUAGE_STAFF" as const,
      href: "/staff/login?role=LANGUAGE_STAFF",
      register: "/staff/register?role=LANGUAGE_STAFF",
      label: dictionary.staff.registeredStaff,
      hint: dictionary.staff.registeredStaffHint,
    },
    {
      role: "WORKER" as const,
      href: "/staff/login?role=WORKER",
      register: "/staff/register?role=WORKER",
      label: dictionary.staff.userAccount,
      hint: dictionary.staff.userAccountHint,
    },
  ];
}
