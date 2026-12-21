import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import { LOCALES } from "@/types/i18n";

test("every locale has applicant status and language copy", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.language);
    assert.ok(dictionary.staff.status);
    assert.ok(dictionary.staff.pending);
    assert.ok(dictionary.staff.admitted);
    assert.ok(dictionary.staff.rejected);
    assert.ok(dictionary.staff.pendingTitle);
    assert.ok(dictionary.staff.pendingBody);
    assert.ok(dictionary.staff.rejectedTitle);
    assert.ok(dictionary.staff.rejectedBody);
  }
  assert.notEqual(getDictionary("en").staff.pendingTitle, getDictionary("zh-TW").staff.pendingTitle);
  assert.notEqual(getDictionary("en").staff.pending, getDictionary("id").staff.pending);
  assert.notEqual(getDictionary("en").language, getDictionary("vi").language);
  assert.notEqual(getDictionary("en").staff.status, getDictionary("tl").staff.status);
  assert.notEqual(getDictionary("en").staff.pending, getDictionary("tl").staff.pending);
  assert.notEqual(getDictionary("en").staff.registeredStaff, getDictionary("tl").staff.registeredStaff);
  assert.notEqual(getDictionary("en").staff.userAccount, getDictionary("tl").staff.userAccount);
});
