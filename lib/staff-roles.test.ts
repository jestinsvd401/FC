import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACCOUNT_ROLES,
  admissionRowClass,
  canAdmitApplication,
  canRequestSuperAdminReset,
  canReviewAdmissions,
  isAccountRole,
  isStaffRole,
  matchesLoginRole,
  PEOPLE_ROLES,
  postLoginPath,
  REGISTER_ROLES,
  registrationStaffStatus,
  STAFF_STATUSES,
} from "@/lib/staff-roles";

test("registered accounts are Super Admin, Admin, Staff, and Users", () => {
  assert.deepEqual(ACCOUNT_ROLES, ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF", "WORKER"]);
  assert.equal(isAccountRole("SUPER_ADMIN"), true);
  assert.equal(isAccountRole("ADMIN"), true);
  assert.equal(isAccountRole("LANGUAGE_STAFF"), true);
  assert.equal(isAccountRole("WORKER"), true);
  assert.equal(isAccountRole("VOLUNTEER"), false);
  assert.equal(isStaffRole("VOLUNTEER"), false);
  assert.deepEqual(REGISTER_ROLES, ["ADMIN", "LANGUAGE_STAFF", "WORKER"]);
});

test("login category must match the account role", () => {
  assert.equal(matchesLoginRole("WORKER", "WORKER"), true);
  assert.equal(matchesLoginRole("ADMIN", "WORKER"), false);
  assert.equal(matchesLoginRole("SUPER_ADMIN", "ADMIN"), false);
  assert.equal(matchesLoginRole(undefined, "WORKER"), true);
  assert.equal(matchesLoginRole("WORKER", "VOLUNTEER"), false);
});

test("post-login paths keep Super Admin on the hub and send pending applicants to wait", () => {
  assert.equal(postLoginPath("SUPER_ADMIN", "ADMITTED"), "/staff/super");
  assert.equal(postLoginPath("SUPER_ADMIN", "PENDING"), "/staff/super");
  assert.equal(postLoginPath("ADMIN", "ADMITTED"), "/staff/desk");
  assert.equal(postLoginPath("LANGUAGE_STAFF", "ADMITTED"), "/staff/desk");
  assert.equal(postLoginPath("WORKER", "ADMITTED"), "/account");
  assert.equal(postLoginPath("ADMIN", "PENDING"), "/staff/pending");
  assert.equal(postLoginPath("LANGUAGE_STAFF", "REJECTED"), "/staff/pending");
  assert.equal(postLoginPath("WORKER", "PENDING"), "/staff/pending");
  assert.equal(postLoginPath("WORKER", "REJECTED"), "/staff/pending");
});

test("self-registration is pending; Super Admin stays admitted", () => {
  assert.equal(registrationStaffStatus("ADMIN"), "PENDING");
  assert.equal(registrationStaffStatus("LANGUAGE_STAFF"), "PENDING");
  assert.equal(registrationStaffStatus("WORKER"), "PENDING");
  assert.equal(registrationStaffStatus("SUPER_ADMIN"), "ADMITTED");
});

test("Super Admin people list includes Users and excludes Volunteer", () => {
  assert.deepEqual(PEOPLE_ROLES, ["SUPER_ADMIN", "ADMIN", "LANGUAGE_STAFF", "WORKER"]);
  assert.equal(PEOPLE_ROLES.includes("WORKER"), true);
  assert.equal((PEOPLE_ROLES as readonly string[]).includes("VOLUNTEER"), false);
});

test("approval rows keep distinct colors for pending, admitted, and rejected", () => {
  assert.deepEqual(STAFF_STATUSES, ["PENDING", "ADMITTED", "REJECTED"]);
  assert.equal(admissionRowClass("PENDING"), "bg-amber-200");
  assert.equal(admissionRowClass("ADMITTED"), "bg-emerald-200");
  assert.equal(admissionRowClass("REJECTED"), "bg-red-200");
});

test("Admit is only shown for pending applications", () => {
  assert.equal(canAdmitApplication("PENDING"), true);
  assert.equal(canAdmitApplication("ADMITTED"), false);
  assert.equal(canAdmitApplication("REJECTED"), false);
});

test("only Super Admin reviews and admits pending users", () => {
  assert.equal(canReviewAdmissions("SUPER_ADMIN"), true);
  assert.equal(canReviewAdmissions("ADMIN"), false);
  assert.equal(canReviewAdmissions("LANGUAGE_STAFF"), false);
  assert.equal(canReviewAdmissions("WORKER"), false);
  assert.equal(canReviewAdmissions(null), false);
});

test("administrators, registered staff, and users may ask Super Admin to reset a password", () => {
  assert.equal(canRequestSuperAdminReset("ADMIN"), true);
  assert.equal(canRequestSuperAdminReset("LANGUAGE_STAFF"), true);
  assert.equal(canRequestSuperAdminReset("WORKER"), true);
  assert.equal(canRequestSuperAdminReset("SUPER_ADMIN"), false);
  assert.equal(canRequestSuperAdminReset("VOLUNTEER"), false);
  assert.equal(canRequestSuperAdminReset(null), false);
});
