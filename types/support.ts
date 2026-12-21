import type { DeskKindName } from "@/lib/desk";

export type CheckInLevel = "ok" | "rest" | "support";

export type CheckInRecord = {
  id: string;
  workerId: string;
  moodScore: number;
  stressLevel: number;
  energyScore: number;
  sleepScore: number;
  totalScore: number;
  resultLevel: CheckInLevel;
  breathCycles: number;
  breathOutcome: "finished" | "difficulty" | "";
  notes: string | null;
  createdAt: string;
};

export type ChatStatusValue = "PENDING" | "ACTIVE" | "CLOSED";

export type ChatLinkage = {
  languageMatch: boolean;
  admittedMatch: boolean;
  kindMatch: boolean;
  linkageOk: boolean;
};

export type ChatSessionRecord = {
  id: string;
  workerId: string;
  volunteerId: string | null;
  assigneeId: string | null;
  volunteerAlias: string;
  language: string;
  serviceKind: DeskKindName;
  status: ChatStatusValue;
  languageMatch: boolean;
  admittedMatch: boolean;
  kindMatch: boolean;
  linkageOk: boolean;
  staffEmail?: string | null;
  staffName?: string | null;
  staffRole?: string | null;
  volunteerRole?: string | null;
  workerEmail?: string | null;
  workerName?: string | null;
  workerRole?: string | null;
  assigneeEmail?: string | null;
  assigneeName?: string | null;
  createdAt: string;
};

export type ChatHistoryItem = ChatSessionRecord & {
  messages: ChatMessageRecord[];
  fromVisitor?: boolean;
};

export type ChatMessageRecord = {
  id: string;
  sessionId: string;
  from: "visitor" | "staff";
  body: string;
  createdAt: string;
};

export type CommunityGroup = {
  id: string;
  name: string;
  city: string;
  interest: string;
  memberCount: number;
  vettedBy: string;
};

export type AnnouncementRecord = {
  id: string;
  title: string;
  body: string;
  language: string;
  published: boolean;
  mediaUrl: string | null;
  mediaKind: "image" | "video" | null;
  createdAt: string;
  updatedAt: string;
};

export type CommunityEvent = {
  id: string;
  title: string;
  when: string;
  city: string;
  host: string;
  spots: number;
  createdAt: string;
  mediaUrl: string | null;
  mediaKind: "image" | "video" | null;
};

export type WarpFeedKind = "news" | "event";

/** Unified Home WarpCarousel card: saved news plus community events. */
export type WarpFeedItem = {
  id: string;
  kind: WarpFeedKind;
  title: string;
  body: string;
  createdAt: string;
  mediaUrl: string | null;
  mediaKind: "image" | "video" | null;
  when?: string;
  city?: string;
  host?: string;
  spots?: number;
};

export type HomeCountryCode = "id" | "vn" | "ph" | "th";
