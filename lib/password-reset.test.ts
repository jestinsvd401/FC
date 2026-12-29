import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import { forgotPasswordSchema } from "@/lib/admin-schemas";
import { passwordApprovedOutboxBody } from "@/lib/password-reset";
import { hashPassword, secretsEqual, verifyPassword } from "@/lib/password";
import { LOCALES } from "@/types/i18n";

test("forgot password requires the requester's new password", () => {
  assert.equal(forgotPasswordSchema.safeParse({ email: "admin@example.com" }).success, false);
  assert.equal(forgotPasswordSchema.safeParse({ email: "admin@example.com", password: "ab" }).success, false);
  assert.equal(
    forgotPasswordSchema.safeParse({ email: "admin@example.com", password: "new-pass-ok" }).success,
    true,
  );
});

test("secretsEqual is length-safe and case-sensitive", () => {
  assert.equal(secretsEqual("abc", "abc"), true);
  assert.equal(secretsEqual("abc", "ab"), false);
  assert.equal(secretsEqual("Abc", "abc"), false);
});

test("chosen passwords are stored as hashes and approval mail omits secrets", () => {
  const chosen = "user-chose-this";
  const stored = hashPassword(chosen);
  assert.equal(stored.includes(chosen), false);
  assert.equal(verifyPassword(chosen, stored), true);
  const body = passwordApprovedOutboxBody("admin@example.com");
  assert.match(body, /admin@example.com/);
  assert.doesNotMatch(body, /Password:/);
  assert.equal(body.includes(chosen), false);
  assert.equal(body.includes(stored), false);
});

test("every locale has Super Admin approve-password dashboard copy", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.super.resetRequests);
    assert.ok(dictionary.super.resetRequestsHint);
    assert.ok(dictionary.super.resetRequestsEmpty);
    assert.ok(dictionary.super.approvePassword);
    assert.ok(dictionary.super.passwordApproved);
    assert.ok(dictionary.staff.forgotSubmit);
    assert.ok(dictionary.staff.forgotHint);
    assert.ok(dictionary.staff.newPassword);
  }
  assert.notEqual(getDictionary("en").super.approvePassword, getDictionary("zh-TW").super.approvePassword);
  assert.notEqual(getDictionary("en").super.passwordApproved, getDictionary("id").super.passwordApproved);
  assert.notEqual(getDictionary("en").staff.forgotSubmit, getDictionary("vi").staff.forgotSubmit);
  assert.notEqual(getDictionary("en").super.resetRequests, getDictionary("tl").super.resetRequests);
  assert.notEqual(getDictionary("en").staff.forgotHint, getDictionary("th").staff.forgotHint);
});
