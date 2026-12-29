import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADMIN_COOKIE,
  ADMIN_EMAIL_COOKIE,
  STAFF_SESSION_MAX_AGE,
  STAFF_STATUS_COOKIE,
  applyStaffSessionCookies,
  expireStaffSessionCookies,
  staffSessionCookieOptions,
} from "@/lib/session-cookies";

test("staff session cookies are host-only, Lax, HttpOnly, and not device-bound", () => {
  const options = staffSessionCookieOptions(STAFF_SESSION_MAX_AGE, "production");
  assert.equal(options.httpOnly, true);
  assert.equal(options.secure, true);
  assert.equal(options.sameSite, "lax");
  assert.equal(options.path, "/");
  assert.equal(options.maxAge, STAFF_SESSION_MAX_AGE);
  assert.equal("domain" in options, false);
  assert.equal("partitioned" in options, false);
  assert.equal("userAgent" in options, false);
  assert.equal("ip" in options, false);
  assert.equal("device" in options, false);
});

test("dev cookies stay non-Secure so localhost HTTP can sign in", () => {
  assert.equal(staffSessionCookieOptions(STAFF_SESSION_MAX_AGE, "development").secure, false);
});

test("session cookies store role, email, and status only", () => {
  const wrote: { name: string; value: string; options: ReturnType<typeof staffSessionCookieOptions> }[] = [];
  applyStaffSessionCookies(
    {
      set(name, value, options) {
        wrote.push({ name, value, options });
      },
    },
    { email: "owner@example.com", role: "SUPER_ADMIN", status: "ADMITTED" },
  );
  assert.deepEqual(
    wrote.map((item) => item.name),
    [ADMIN_COOKIE, ADMIN_EMAIL_COOKIE, STAFF_STATUS_COOKIE],
  );
  assert.deepEqual(
    wrote.map((item) => item.value),
    ["SUPER_ADMIN", "owner@example.com", "ADMITTED"],
  );
  expireStaffSessionCookies({
    set(name, value, options) {
      wrote.push({ name, value, options });
    },
  });
  assert.equal(wrote.at(-1)?.options.maxAge, 0);
});
