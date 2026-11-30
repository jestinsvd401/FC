import { CLINICS, GUIDES } from "@/lib/catalog";
import { hashPassword } from "@/lib/password";
import type { ClinicRecord, GuideRecord } from "@/types/catalog";
import type {
  ChatMessageRecord,
  ChatSessionRecord,
  CheckInRecord,
} from "@/types/support";

export type StaffRoleName =
  | "WORKER"
  | "VOLUNTEER"
  | "ADMIN"
  | "SUPER_ADMIN"
  | "LANGUAGE_STAFF";

export type StaffStatusName = "PENDING" | "ADMITTED" | "REJECTED";

export type StaffUser = {
  id: string;
  email: string;
  passwordHash: string | null;
  displayName: string;
  role: StaffRoleName;
  languagePref: string;
  staffStatus: StaffStatusName;
  phone: string;
  organization: string;
};

/** @deprecated use StaffUser */
export type AdminUser = StaffUser;

type Memory = {
  checkIns: CheckInRecord[];
  sessions: ChatSessionRecord[];
  messages: ChatMessageRecord[];
  clinics: ClinicRecord[];
  guides: GuideRecord[];
  users: StaffUser[];
};

const globalForMemory = globalThis as unknown as { __mhStore?: Memory };

function demoPassword() {
  return process.env.ADMIN_DEMO_PASSWORD ?? "helpdesk-admin";
}

export function memoryStore(): Memory {
  if (!globalForMemory.__mhStore) {
    const hashed = hashPassword(demoPassword());
    globalForMemory.__mhStore = {
      checkIns: [],
      sessions: [],
      messages: [],
      clinics: structuredClone(CLINICS),
      guides: structuredClone(GUIDES),
      users: [
        {
          id: "super-1",
          email: "superadmin@example.com",
          passwordHash: hashed,
          displayName: "Super Admin",
          role: "SUPER_ADMIN",
          languagePref: "en",
          staffStatus: "ADMITTED",
          phone: "",
          organization: "Migrant Helpdesk",
        },
        {
          id: "admin-1",
          email: "admin@example.com",
          passwordHash: hashed,
          displayName: "Helpdesk Admin",
          role: "ADMIN",
          languagePref: "en",
          staffStatus: "ADMITTED",
          phone: "",
          organization: "Migrant Helpdesk",
        },
        {
          id: "lang-pending-1",
          email: "lang.en@example.com",
          passwordHash: hashed,
          displayName: "English desk (pending)",
          role: "LANGUAGE_STAFF",
          languagePref: "en",
          staffStatus: "PENDING",
          phone: "",
          organization: "Language desk",
        },
        {
          id: "vol-1",
          email: "volunteer@example.com",
          passwordHash: null,
          displayName: "Volunteer",
          role: "VOLUNTEER",
          languagePref: "zh-TW",
          staffStatus: "ADMITTED",
          phone: "",
          organization: "",
        },
        {
          id: "work-1",
          email: "worker@example.com",
          passwordHash: null,
          displayName: "Worker",
          role: "WORKER",
          languagePref: "id",
          staffStatus: "ADMITTED",
          phone: "",
          organization: "",
        },
      ],
    };
  }
  return globalForMemory.__mhStore;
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
    phone: user.phone,
    organization: user.organization,
  };
}
