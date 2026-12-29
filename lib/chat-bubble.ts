import type { ChatMessageRecord } from "@/types/support";

export type ChatMessageFrom = ChatMessageRecord["from"];

/** WORKER / anonymous user messages. Dark blue + white text. */
export const USER_CHAT_BUBBLE_TONE_CLASS = "bg-blue-800 text-white";

/** ADMIN / LANGUAGE_STAFF / SUPER_ADMIN replies. Amber + near-black text. */
export const STAFF_CHAT_BUBBLE_TONE_CLASS = "bg-amber-300 text-zinc-950";

/** Shared frame for live thread bubbles (user chat and staff desk). */
export const CHAT_THREAD_BUBBLE_FRAME_CLASS =
  "max-w-[90%] rounded-xl border-4 border-zinc-950 px-3 py-2 font-bold";

/** Compact Super Admin transcript bubbles — same tones, smaller chrome. */
export const CHAT_TRACE_BUBBLE_FRAME_CLASS =
  "max-w-[90%] rounded-lg border-2 border-zinc-950 px-2 py-1 text-sm font-semibold";

export function isStaffChatMessage(from: ChatMessageFrom) {
  return from === "staff";
}

/** Role colors stay the same on every surface: user = blue, staff = amber. */
export function chatBubbleToneClass(from: ChatMessageFrom) {
  return isStaffChatMessage(from) ? STAFF_CHAT_BUBBLE_TONE_CLASS : USER_CHAT_BUBBLE_TONE_CLASS;
}

/** Own messages sit on the right. Color still follows role, not the viewer. */
export function chatBubbleOwnAlignClass(from: ChatMessageFrom, viewer: "user" | "staff") {
  const mine = viewer === "staff" ? isStaffChatMessage(from) : from === "visitor";
  return mine ? "ml-auto" : "";
}

export function chatThreadBubbleClass(from: ChatMessageFrom, viewer: "user" | "staff") {
  return [CHAT_THREAD_BUBBLE_FRAME_CLASS, chatBubbleToneClass(from), chatBubbleOwnAlignClass(from, viewer)]
    .filter(Boolean)
    .join(" ");
}

/** Super Admin traces: user left (blue), staff right (amber). */
export function chatTraceBubbleClass(from: ChatMessageFrom) {
  return [
    CHAT_TRACE_BUBBLE_FRAME_CLASS,
    chatBubbleToneClass(from),
    isStaffChatMessage(from) ? "ml-auto" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
