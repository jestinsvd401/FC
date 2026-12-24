import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adminMayClaimSession,
  canListChatInInbox,
  canSendStaffReply,
  canViewChat,
  isPendingStaffApplication,
  isPrivateStaffThread,
} from "@/lib/chat-rules";

const adminUser = { workerId: "user-1", volunteerId: "admin-1", assigneeId: "admin-1", volunteerRole: "ADMIN", staffRole: "ADMIN" };
const privateThread = {
  workerId: "user-1",
  volunteerId: "staff-1",
  assigneeId: "admin-1",
  volunteerRole: "LANGUAGE_STAFF",
  staffRole: "LANGUAGE_STAFF",
  status: "ACTIVE",
};
const pendingApplication = {
  workerId: "user-1",
  volunteerId: "staff-1",
  assigneeId: null,
  volunteerRole: "LANGUAGE_STAFF",
  staffRole: "LANGUAGE_STAFF",
  status: "PENDING",
};

test("Admin-User chat is not private; Staff-User chat is", () => {
  assert.equal(isPrivateStaffThread(adminUser), false);
  assert.equal(isPrivateStaffThread(privateThread), true);
  assert.equal(isPrivateStaffThread({ ...adminUser, volunteerId: null }), false);
});

test("User, Admin, and Super Admin can view Admin-User chat; other staff cannot", () => {
  assert.equal(canViewChat(adminUser, { role: "WORKER", status: "ADMITTED", userId: "user-1" }), true);
  assert.equal(canViewChat(adminUser, { role: "ADMIN", status: "ADMITTED", userId: "admin-1" }), true);
  assert.equal(canViewChat(adminUser, { role: "SUPER_ADMIN", status: "ADMITTED", userId: "super-1" }), true);
  assert.equal(canViewChat(adminUser, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-1" }), false);
  assert.equal(canViewChat(adminUser, { role: "ADMIN", status: "ADMITTED", userId: "admin-2" }), false);
});

test("Staff-User messages are only visible to that staff, that user, and Super Admin", () => {
  assert.equal(canViewChat(privateThread, { role: "WORKER", status: "ADMITTED", userId: "user-1" }), true);
  assert.equal(canViewChat(privateThread, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-1" }), true);
  assert.equal(canViewChat(privateThread, { role: "SUPER_ADMIN", status: "ADMITTED", userId: "super-1" }), true);
  assert.equal(canViewChat(privateThread, { role: "ADMIN", status: "ADMITTED", userId: "admin-1" }), false);
  assert.equal(canViewChat(privateThread, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-2" }), false);
  assert.equal(canViewChat(privateThread, { role: "ADMIN", status: "PENDING", userId: "admin-1" }), false);
  assert.equal(
    canViewChat(privateThread, { role: null, status: null, visitorWorkerId: "user-1" }),
    true,
  );
  assert.equal(
    canViewChat(privateThread, {
      role: "ADMIN",
      status: "ADMITTED",
      userId: "admin-1",
      visitorWorkerId: "user-1",
    }),
    false,
  );
});

test("Admin cannot reply after staff is connected; linked staff can", () => {
  assert.equal(canSendStaffReply(adminUser, { role: "ADMIN", status: "ADMITTED", userId: "admin-1" }), true);
  assert.equal(canSendStaffReply(privateThread, { role: "ADMIN", status: "ADMITTED", userId: "admin-1" }), false);
  assert.equal(canSendStaffReply(privateThread, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-1" }), true);
  assert.equal(canSendStaffReply(privateThread, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-2" }), false);
  assert.equal(canSendStaffReply(privateThread, { role: "SUPER_ADMIN", status: "ADMITTED", userId: "super-1" }), true);
});

test("Admin inbox drops private staff threads; Super Admin keeps them", () => {
  assert.equal(canListChatInInbox(adminUser, { id: "admin-1", role: "ADMIN" }), true);
  assert.equal(canListChatInInbox(privateThread, { id: "admin-1", role: "ADMIN" }), false);
  assert.equal(canListChatInInbox(privateThread, { id: "staff-1", role: "LANGUAGE_STAFF" }), true);
  assert.equal(canListChatInInbox(privateThread, { id: "staff-2", role: "LANGUAGE_STAFF" }), false);
  assert.equal(canListChatInInbox(privateThread, { id: "super-1", role: "SUPER_ADMIN" }), true);
  assert.equal(adminMayClaimSession(privateThread), false);
  assert.equal(adminMayClaimSession(adminUser), true);
});

test("pending staff applications are only for the requested staff, that user, and Super Admin", () => {
  assert.equal(isPendingStaffApplication(pendingApplication), true);
  assert.equal(isPendingStaffApplication(privateThread), false);
  assert.equal(canViewChat(pendingApplication, { role: "WORKER", status: "ADMITTED", userId: "user-1" }), true);
  assert.equal(canViewChat(pendingApplication, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-1" }), true);
  assert.equal(canViewChat(pendingApplication, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-2" }), false);
  assert.equal(canViewChat(pendingApplication, { role: "ADMIN", status: "ADMITTED", userId: "admin-1" }), false);
  assert.equal(canViewChat(pendingApplication, { role: "SUPER_ADMIN", status: "ADMITTED", userId: "super-1" }), true);
  assert.equal(canListChatInInbox(pendingApplication, { id: "staff-1", role: "LANGUAGE_STAFF" }), true);
  assert.equal(canListChatInInbox(pendingApplication, { id: "staff-2", role: "LANGUAGE_STAFF" }), false);
  assert.equal(canListChatInInbox(pendingApplication, { id: "admin-1", role: "ADMIN" }), false);
  assert.equal(canSendStaffReply(pendingApplication, { role: "LANGUAGE_STAFF", status: "ADMITTED", userId: "staff-1" }), false);
  assert.equal(canSendStaffReply(pendingApplication, { role: "SUPER_ADMIN", status: "ADMITTED", userId: "super-1" }), true);
});

test("one registered user cannot view another user's thread, even with that visitor cookie", () => {
  assert.equal(canViewChat(adminUser, { role: "WORKER", status: "ADMITTED", userId: "user-2" }), false);
  assert.equal(
    canViewChat(adminUser, {
      role: "WORKER",
      status: "ADMITTED",
      userId: "user-2",
      visitorWorkerId: "user-1",
    }),
    false,
  );
  assert.equal(canViewChat(privateThread, { role: "WORKER", status: "ADMITTED", userId: "user-2" }), false);
  assert.equal(
    canViewChat(adminUser, { role: null, status: null, visitorWorkerId: "user-1" }),
    true,
  );
});
