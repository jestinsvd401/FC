/**
 * Jestin George's personal LINE ID (not an Official Account).
 * Personal IDs use the ~ add-friend pattern; OA basic IDs use @.
 * https://line.me/R/ti/p/~jestinsvd opens LINE on mobile and shows a QR on desktop.
 * Override with NEXT_PUBLIC_LINE_ID or a full NEXT_PUBLIC_LINE_ADD_FRIEND_URL.
 */
export const LINE_PERSONAL_ID = "jestinsvd";

export function lineAddFriendUrl(
  personalId = process.env.NEXT_PUBLIC_LINE_ID,
  fullUrl = process.env.NEXT_PUBLIC_LINE_ADD_FRIEND_URL,
): string {
  const explicit = fullUrl?.trim();
  if (explicit) return explicit;
  const id = (personalId?.trim() || LINE_PERSONAL_ID).replace(/^[@~]/, "");
  return `https://line.me/R/ti/p/~${id}`;
}

/** Placeholder Migrant Helpdesk contacts. Not GOH or MOL numbers. */
export const HELPDESK_CONTACT = {
  name: "Migrant Helpdesk",
  phoneDisplay: "+886 2 8100 2477",
  phoneTel: "+886281002477",
  email: "hello@migrant-helpdesk.tw",
  address: "Migrant Helpdesk, 4F, No. 27, Sec. 1, Zhongxiao E. Rd, Zhongzheng Dist., Taipei City 100, Taiwan",
  hours: "At Your Service 24x7",
  lineUrl: lineAddFriendUrl(),
} as const;
