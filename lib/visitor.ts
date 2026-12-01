import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

export async function visitorKeyFromCookie() {
  const jar = await cookies();
  const existing = jar.get("mh_visitor")?.value;
  if (existing && existing.length >= 8) return existing;
  const next = randomBytes(12).toString("hex");
  jar.set("mh_visitor", next, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return next;
}
