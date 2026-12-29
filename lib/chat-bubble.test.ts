import assert from "node:assert/strict";
import { test } from "node:test";
import { getDictionary } from "@/dictionaries";
import {
  USER_CHAT_BUBBLE_TONE_CLASS,
  STAFF_CHAT_BUBBLE_TONE_CLASS,
  chatBubbleOwnAlignClass,
  chatBubbleToneClass,
  chatThreadBubbleClass,
  chatTraceBubbleClass,
  isStaffChatMessage,
} from "@/lib/chat-bubble";
import { LOCALES } from "@/types/i18n";

test("user and staff bubble tones are distinct and high-contrast", () => {
  assert.equal(isStaffChatMessage("visitor"), false);
  assert.equal(isStaffChatMessage("staff"), true);
  assert.equal(chatBubbleToneClass("visitor"), USER_CHAT_BUBBLE_TONE_CLASS);
  assert.equal(chatBubbleToneClass("staff"), STAFF_CHAT_BUBBLE_TONE_CLASS);
  assert.notEqual(USER_CHAT_BUBBLE_TONE_CLASS, STAFF_CHAT_BUBBLE_TONE_CLASS);
  assert.match(USER_CHAT_BUBBLE_TONE_CLASS, /bg-blue-800/);
  assert.match(USER_CHAT_BUBBLE_TONE_CLASS, /text-white/);
  assert.match(STAFF_CHAT_BUBBLE_TONE_CLASS, /bg-amber-300/);
  assert.match(STAFF_CHAT_BUBBLE_TONE_CLASS, /text-zinc-950/);
});

test("own-message alignment is per viewer; colors stay role-based", () => {
  assert.equal(chatBubbleOwnAlignClass("visitor", "user"), "ml-auto");
  assert.equal(chatBubbleOwnAlignClass("staff", "user"), "");
  assert.equal(chatBubbleOwnAlignClass("staff", "staff"), "ml-auto");
  assert.equal(chatBubbleOwnAlignClass("visitor", "staff"), "");
  assert.match(chatThreadBubbleClass("visitor", "user"), /bg-blue-800/);
  assert.match(chatThreadBubbleClass("staff", "user"), /bg-amber-300/);
  assert.match(chatThreadBubbleClass("staff", "staff"), /ml-auto/);
  assert.match(chatThreadBubbleClass("visitor", "staff"), /bg-blue-800/);
  assert.doesNotMatch(chatThreadBubbleClass("visitor", "staff"), /ml-auto/);
});

test("Super Admin traces use the same role colors", () => {
  assert.match(chatTraceBubbleClass("visitor"), /bg-blue-800/);
  assert.match(chatTraceBubbleClass("staff"), /bg-amber-300/);
  assert.match(chatTraceBubbleClass("staff"), /ml-auto/);
  assert.doesNotMatch(chatTraceBubbleClass("visitor"), /ml-auto/);
});

test("every locale labels the user and staff sides of a chat", () => {
  for (const locale of LOCALES) {
    const dictionary = getDictionary(locale);
    assert.ok(dictionary.chat.userSide);
    assert.ok(dictionary.chat.staffSide);
    assert.notEqual(dictionary.chat.userSide, dictionary.chat.staffSide);
  }
  assert.notEqual(getDictionary("en").chat.userSide, getDictionary("zh-TW").chat.userSide);
  assert.notEqual(getDictionary("en").chat.staffSide, getDictionary("id").chat.staffSide);
  assert.notEqual(getDictionary("en").chat.userSide, getDictionary("vi").chat.userSide);
  assert.notEqual(getDictionary("en").chat.staffSide, getDictionary("tl").chat.staffSide);
  assert.notEqual(getDictionary("en").chat.userSide, getDictionary("th").chat.userSide);
});
