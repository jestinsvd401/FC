import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import {
  newIssuedPassword,
  passwordIssuedOutboxBody,
  resetIssuedOutboxBody,
} from "@/lib/password-reset";
import { LOCALES } from "@/types/i18n";

test("issued passwords are random and never logged by helpers", () => {
  const first = newIssuedPassword();
  const second = newIssuedPassword();
  assert.equal(first.length, 12);
  assert.equal(second.length, 12);
  assert.notEqual(first, second);
  const body = passwordIssuedOutboxBody("admin@example.com");
  assert.match(body, /admin@example.com/);
  assert.doesNotMatch(body, /Password:/);
  assert.equal(body.includes(first), false);
  assert.equal(body.includes(second), false);
});

test("reset outbox copy names the account and omits the link token", () => {
  const body = resetIssuedOutboxBody("worker@example.com");
  assert.match(body, /worker@example.com/);
  assert.doesNotMatch(body, /token=/);
  assert.doesNotMatch(body, /\/staff\/reset/);
});

test("every locale has Super Admin password-reset dashboard copy", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.super.resetRequests);
    assert.ok(dictionary.super.resetRequestsHint);
    assert.ok(dictionary.super.resetRequestsEmpty);
    assert.ok(dictionary.super.sendPassword);
    assert.ok(dictionary.super.sendReset);
    assert.ok(dictionary.super.passwordIssuedOnce);
    assert.ok(dictionary.super.resetLinkIssued);
    assert.ok(dictionary.staff.forgotSubmit);
    assert.ok(dictionary.staff.forgotHint);
  }
  assert.notEqual(getDictionary("en").super.sendPassword, getDictionary("zh-TW").super.sendPassword);
  assert.notEqual(getDictionary("en").super.sendReset, getDictionary("id").super.sendReset);
  assert.notEqual(getDictionary("en").staff.forgotSubmit, getDictionary("vi").staff.forgotSubmit);
  assert.notEqual(getDictionary("en").super.resetRequests, getDictionary("tl").super.resetRequests);
  assert.notEqual(getDictionary("en").super.hideSecret, getDictionary("th").super.hideSecret);
});
