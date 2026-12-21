export type ChatViewer = {
  role: string | null;
  status: string | null;
  userId?: string | null;
  visitorWorkerId?: string | null;
};

export type ChatThread = {
  workerId: string;
  volunteerId: string | null;
  assigneeId: string | null;
  volunteerRole?: string | null;
  staffRole?: string | null;
  status?: string | null;
};

/** Staff–User thread: volunteer is admitted language staff. Admin cannot read it. */
export function isPrivateStaffThread(session: ChatThread) {
  if (!session.volunteerId) return false;
  if (session.volunteerRole === "LANGUAGE_STAFF") return true;
  if (!session.volunteerRole && session.staffRole === "LANGUAGE_STAFF") return true;
  return false;
}

/** Direct User→Staff application waiting for any registered staff to accept. */
export function isPendingStaffApplication(session: ChatThread) {
  return isPrivateStaffThread(session) && session.status === "PENDING";
}

export function canViewChat(session: ChatThread, actor: ChatViewer) {
  if (actor.role === "SUPER_ADMIN" && actor.status === "ADMITTED") return true;
  if (actor.userId && actor.userId === session.workerId) return true;
  const admittedStaff =
    actor.status === "ADMITTED" && (actor.role === "ADMIN" || actor.role === "LANGUAGE_STAFF");
  if (!admittedStaff && actor.visitorWorkerId && actor.visitorWorkerId === session.workerId) {
    return true;
  }
  if (isPrivateStaffThread(session)) {
    if (actor.role === "LANGUAGE_STAFF" && actor.status === "ADMITTED") {
      if (isPendingStaffApplication(session)) return true;
      return Boolean(actor.userId && actor.userId === session.volunteerId);
    }
    return false;
  }
  if (admittedStaff) {
    return Boolean(actor.userId && (actor.userId === session.assigneeId || actor.userId === session.volunteerId));
  }
  return false;
}

export function canSendStaffReply(session: ChatThread, actor: ChatViewer) {
  if (actor.role === "SUPER_ADMIN" && actor.status === "ADMITTED") return true;
  if (actor.status !== "ADMITTED" || !actor.userId) return false;
  if (isPrivateStaffThread(session)) {
    if (isPendingStaffApplication(session)) return false;
    return actor.role === "LANGUAGE_STAFF" && actor.userId === session.volunteerId;
  }
  if (actor.role === "ADMIN" || actor.role === "LANGUAGE_STAFF") {
    return actor.userId === session.assigneeId || actor.userId === session.volunteerId;
  }
  return false;
}

export function canListChatInInbox(session: ChatThread, staff: { id: string; role: string }) {
  if (staff.role === "SUPER_ADMIN") return true;
  if (staff.role === "LANGUAGE_STAFF") {
    if (isPendingStaffApplication(session)) return true;
    return session.volunteerId === staff.id || session.assigneeId === staff.id;
  }
  if (staff.role === "ADMIN") {
    if (isPrivateStaffThread(session)) return false;
    return session.assigneeId === staff.id || session.volunteerId === staff.id;
  }
  return false;
}

export function adminMayClaimSession(session: ChatThread) {
  return !isPrivateStaffThread(session);
}
