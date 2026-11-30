export const SUPER_ADMIN_INBOX = "jestinsvd@gmail.com";

export function superAdminEmail() {
  const value = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  return value && value.length > 3 ? value : SUPER_ADMIN_INBOX;
}

export function notifyInboxEmail() {
  return SUPER_ADMIN_INBOX;
}

export function superAdminPassword() {
  return process.env.SUPER_ADMIN_PASSWORD?.trim() || process.env.ADMIN_DEMO_PASSWORD || "helpdesk-admin";
}

export function appBaseUrl(request?: Request) {
  const fromEnv = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`;
  if (request) return new URL(request.url).origin;
  return "https://migrant-helpdesk.vercel.app";
}
