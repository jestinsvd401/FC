import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SUPER_ADMIN_INBOX,
  isSuperAdminEmail,
  superAdminEmail,
  superAdminPasswordMatches,
} from "@/lib/super-admin-account";

test("Super Admin email matches the inbox and env override", () => {
  assert.equal(isSuperAdminEmail(SUPER_ADMIN_INBOX), true);
  assert.equal(isSuperAdminEmail(` ${SUPER_ADMIN_INBOX.toUpperCase()} `), true);
  assert.equal(isSuperAdminEmail("admin@example.com"), false);
  assert.equal(isSuperAdminEmail(superAdminEmail()), true);
});

test("env Super Admin password is accepted for the inbox email", () => {
  const previous = process.env.SUPER_ADMIN_PASSWORD;
  process.env.SUPER_ADMIN_PASSWORD = "device-login-test-secret";
  try {
    assert.equal(superAdminPasswordMatches(SUPER_ADMIN_INBOX, "device-login-test-secret"), true);
    assert.equal(superAdminPasswordMatches(SUPER_ADMIN_INBOX, "wrong-secret"), false);
    assert.equal(superAdminPasswordMatches("admin@example.com", "device-login-test-secret"), false);
  } finally {
    if (previous === undefined) delete process.env.SUPER_ADMIN_PASSWORD;
    else process.env.SUPER_ADMIN_PASSWORD = previous;
  }
});
