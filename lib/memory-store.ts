import { CLINICS, GUIDES } from "@/lib/catalog";
import { COMMUNITY_EVENTS, COMMUNITY_GROUPS } from "@/lib/community-catalog";
import { DEFAULT_HOME_ICONS, type HomeIconRecord } from "@/lib/home-icons";
import { DEFAULT_NAV_ITEMS_EN, type NavMenuItemRecord } from "@/lib/org-nav";
import type { DeskKindName } from "@/lib/desk";
import { hashPassword } from "@/lib/password";
import { superAdminEmail, superAdminPassword } from "@/lib/super-admin-account";
import { LOCALES } from "@/types/i18n";
import type { ClinicRecord, GuideRecord } from "@/types/catalog";
import type {
  AnnouncementRecord,
  ChatMessageRecord,
  ChatSessionRecord,
  CheckInRecord,
  CommunityEvent,
  CommunityGroup,
} from "@/types/support";

export type StaffRoleName = "WORKER" | "ADMIN" | "SUPER_ADMIN" | "LANGUAGE_STAFF";

export type StaffStatusName = "PENDING" | "ADMITTED" | "REJECTED";

export type StaffUser = {
  id: string;
  email: string;
  passwordHash: string | null;
  displayName: string;
  role: StaffRoleName;
  languagePref: string;
  staffStatus: StaffStatusName;
  deskKind: DeskKindName;
  phone: string;
  organization: string;
};

/** @deprecated use StaffUser */
export type AdminUser = StaffUser;

export type MailOutboxRecord = {
  id: string;
  kind: "VERIFY" | "RESET" | "PASSWORD";
  toEmail: string;
  subject: string;
  body: string;
  relatedEmail: string;
  actionUrl: string;
  sentAt: string | null;
  createdAt: string;
};

export type PasswordResetRecord = {
  id: string;
  email: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
};

export type PasswordResetRequestRecord = {
  id: string;
  userId: string;
  email: string;
  displayName: string;
  role: StaffRoleName;
  status: "PENDING" | "APPROVED" | "SENT_PASSWORD" | "SENT_RESET";
  passwordHash: string;
  createdAt: string;
  resolvedAt: string | null;
};

type Memory = {
  checkIns: CheckInRecord[];
  sessions: ChatSessionRecord[];
  messages: ChatMessageRecord[];
  clinics: ClinicRecord[];
  guides: GuideRecord[];
  users: StaffUser[];
  announcements: AnnouncementRecord[];
  homeIcons: HomeIconRecord[];
  navItems: NavMenuItemRecord[];
  communityGroups: CommunityGroup[];
  communityEvents: CommunityEvent[];
  mailOutbox: MailOutboxRecord[];
  passwordResets: PasswordResetRecord[];
  passwordResetRequests: PasswordResetRequestRecord[];
};

const globalForMemory = globalThis as unknown as { __mhStore?: Memory };

function demoPassword() {
  return process.env.ADMIN_DEMO_PASSWORD ?? "helpdesk-admin";
}

function superHashed() {
  return hashPassword(superAdminPassword());
}

function staff(
  hashed: string,
  partial: Omit<StaffUser, "passwordHash" | "phone" | "organization"> & {
    phone?: string;
    organization?: string;
    passwordHash?: string | null;
  },
): StaffUser {
  return {
    phone: "",
    organization: "Language desk",
    passwordHash: hashed,
    ...partial,
  };
}

export function memoryStore(): Memory {
  if (!globalForMemory.__mhStore) {
    const hashed = hashPassword(demoPassword());
    const languageStaff = LOCALES.flatMap((locale) => [
      staff(hashed, {
        id: `counselor-${locale}`,
        email: `counselor.${locale.toLowerCase()}@example.com`,
        displayName: `Counselor (${locale})`,
        role: "LANGUAGE_STAFF",
        languagePref: locale,
        staffStatus: "ADMITTED",
        deskKind: "COUNSELOR",
      }),
    ]);
    globalForMemory.__mhStore = {
      checkIns: [],
      sessions: [],
      messages: [],
      clinics: structuredClone(CLINICS),
      guides: structuredClone(GUIDES),
      users: [
        staff(superHashed(), {
          id: "super-1",
          email: superAdminEmail(),
          displayName: "Super Admin",
          role: "SUPER_ADMIN",
          languagePref: "en",
          staffStatus: "ADMITTED",
          deskKind: "COUNSELOR",
          organization: "Migrant Helpdesk",
        }),
        staff(hashed, {
          id: "admin-1",
          email: "admin@example.com",
          displayName: "Helpdesk Admin",
          role: "ADMIN",
          languagePref: "en",
          staffStatus: "ADMITTED",
          deskKind: "COUNSELOR",
          organization: "Migrant Helpdesk",
        }),
        staff(hashed, {
          id: "lang-pending-1",
          email: "lang.en@example.com",
          displayName: "English desk (pending)",
          role: "LANGUAGE_STAFF",
          languagePref: "en",
          staffStatus: "PENDING",
          deskKind: "COUNSELOR",
        }),
        staff(hashed, {
          id: "medical-en",
          email: "medical.en@example.com",
          displayName: "Medical (en)",
          role: "LANGUAGE_STAFF",
          languagePref: "en",
          staffStatus: "ADMITTED",
          deskKind: "MEDICAL",
        }),
        staff(hashed, {
          id: "medical-id",
          email: "medical.id@example.com",
          displayName: "Medical (id)",
          role: "LANGUAGE_STAFF",
          languagePref: "id",
          staffStatus: "ADMITTED",
          deskKind: "MEDICAL",
        }),
        staff(hashed, {
          id: "legal-vi",
          email: "legal.vi@example.com",
          displayName: "Legal (vi)",
          role: "LANGUAGE_STAFF",
          languagePref: "vi",
          staffStatus: "ADMITTED",
          deskKind: "LEGAL",
        }),
        ...languageStaff,
        staff(hashed, {
          id: "work-1",
          email: "worker@example.com",
          displayName: "Worker",
          role: "WORKER",
          languagePref: "id",
          staffStatus: "ADMITTED",
          deskKind: "COUNSELOR",
          organization: "",
        }),
      ],
      announcements: [
        {
          id: "ann-welcome",
          title: "Welcome to Migrant Helpdesk",
          body: "Use the Home icons for emergency numbers, anonymous chat (Medical, Legal, Counselor), health, safety, community groups, and home-country support.",
          language: "all",
          published: true,
          mediaUrl: null,
          mediaKind: null,
          createdAt: "2026-11-30T00:00:00.000Z",
          updatedAt: "2026-11-30T00:00:00.000Z",
        },
      ],
      homeIcons: DEFAULT_HOME_ICONS.map((item) => ({ ...item, id: `icon-${item.iconKey}` })),
      navItems: structuredClone(DEFAULT_NAV_ITEMS_EN),
      communityGroups: structuredClone(COMMUNITY_GROUPS),
      communityEvents: structuredClone(COMMUNITY_EVENTS),
      mailOutbox: [],
      passwordResets: [],
      passwordResetRequests: [],
    };
  }
  const store = globalForMemory.__mhStore;
  store.mailOutbox ??= [];
  store.passwordResets ??= [];
  store.passwordResetRequests ??= [];
  store.navItems ??= structuredClone(DEFAULT_NAV_ITEMS_EN);
  return store;
}

export function newId() {
  return `mem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function publicStaffUser(user: StaffUser) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    languagePref: user.languagePref,
    staffStatus: user.staffStatus,
    deskKind: user.deskKind,
    phone: user.phone,
    organization: user.organization,
  };
}
