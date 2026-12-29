import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import { backOfficeLabel, backOfficePath } from "@/lib/office-nav";
import { postLoginPath } from "@/lib/staff-roles";
import { LOCALES } from "@/types/i18n";

test("back office paths match post-login dashboards per role", () => {
  assert.equal(backOfficePath("SUPER_ADMIN", "ADMITTED"), "/staff/super");
  assert.equal(backOfficePath("ADMIN", "ADMITTED"), "/staff/desk");
  assert.equal(backOfficePath("LANGUAGE_STAFF", "ADMITTED"), "/staff/desk");
  assert.equal(backOfficePath("WORKER", "ADMITTED"), "/account");
  assert.equal(backOfficePath("ADMIN", "PENDING"), "/staff/pending");
  assert.equal(backOfficePath("LANGUAGE_STAFF", "PENDING"), "/staff/pending");
  assert.equal(backOfficePath("WORKER", "REJECTED"), "/staff/pending");
  assert.equal(backOfficePath("ADMIN", "ADMITTED"), postLoginPath("ADMIN", "ADMITTED"));
});

test("back office labels follow role, not the public path", () => {
  const dictionary = getDictionary("en");
  assert.equal(backOfficeLabel("SUPER_ADMIN", dictionary), dictionary.nav.interfaceSuper);
  assert.equal(backOfficeLabel("ADMIN", dictionary), dictionary.nav.interfaceAdmin);
  assert.equal(backOfficeLabel("LANGUAGE_STAFF", dictionary), dictionary.nav.interfaceStaff);
  assert.equal(backOfficeLabel("WORKER", dictionary), dictionary.nav.interfaceUser);
});

test("every locale has back-to-dashboard copy", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.nav.backToOffice);
  }
  assert.notEqual(getDictionary("en").nav.backToOffice, getDictionary("zh-TW").nav.backToOffice);
  assert.notEqual(getDictionary("en").nav.backToOffice, getDictionary("id").nav.backToOffice);
  assert.notEqual(getDictionary("en").nav.backToOffice, getDictionary("vi").nav.backToOffice);
  assert.notEqual(getDictionary("en").nav.backToOffice, getDictionary("tl").nav.backToOffice);
  assert.notEqual(getDictionary("en").nav.backToOffice, getDictionary("th").nav.backToOffice);
});
