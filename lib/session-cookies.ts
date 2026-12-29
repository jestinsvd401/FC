import type { NextResponse } from "next/server";

export const ADMIN_COOKIE = "mh_role";
export const ADMIN_EMAIL_COOKIE = "mh_email";
export const STAFF_STATUS_COOKIE = "mh_status";
export const STAFF_SESSION_MAX_AGE = 60 * 60 * 8;

export type StaffSessionCookies = {
  email: string;
  role: string;
  status: string;
};

type CookieSetter = {
  set: (
    name: string,
    value: string,
    options: {
      httpOnly: boolean;
      secure: boolean;
      sameSite: "lax";
      path: string;
      maxAge: number;
    },
  ) => unknown;
};

/** Host-only first-party session. Not bound to IP, user-agent, or device. */
export function staffSessionCookieOptions(
  maxAge = STAFF_SESSION_MAX_AGE,
  nodeEnv = process.env.NODE_ENV,
) {
  return {
    httpOnly: true,
    secure: nodeEnv === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function applyStaffSessionCookies(store: CookieSetter, session: StaffSessionCookies) {
  const options = staffSessionCookieOptions();
  store.set(ADMIN_COOKIE, session.role, options);
  store.set(ADMIN_EMAIL_COOKIE, session.email, options);
  store.set(STAFF_STATUS_COOKIE, session.status, options);
}

export function expireStaffSessionCookies(store: CookieSetter) {
  const options = staffSessionCookieOptions(0, process.env.NODE_ENV);
  store.set(ADMIN_COOKIE, "", options);
  store.set(ADMIN_EMAIL_COOKIE, "", options);
  store.set(STAFF_STATUS_COOKIE, "", options);
}

export function attachStaffSession(response: NextResponse, session: StaffSessionCookies) {
  applyStaffSessionCookies(response.cookies, session);
  return response;
}

export function clearStaffSession(response: NextResponse) {
  expireStaffSessionCookies(response.cookies);
  return response;
}
