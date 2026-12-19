import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACCOUNT_ROLES,
  isAccountRole,
  isStaffRole,
  matchesLoginRole,
  postLoginPath,
  REGISTER_ROLES,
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

test("post-login paths keep staff routes and send users to their account", () => {
  assert.equal(postLoginPath("SUPER_ADMIN", "ADMITTED"), "/staff/super");
  assert.equal(postLoginPath("ADMIN", "ADMITTED"), "/staff/desk");
  assert.equal(postLoginPath("LANGUAGE_STAFF", "ADMITTED"), "/staff/desk");
  assert.equal(postLoginPath("WORKER", "ADMITTED"), "/account");
  assert.equal(postLoginPath("ADMIN", "PENDING"), "/staff/pending");
});
