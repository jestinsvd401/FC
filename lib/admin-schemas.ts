import { z } from "zod";
import { ACCOUNT_ROLES, REGISTER_ROLES } from "@/lib/staff-roles";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4).max(72),
  role: z.enum(ACCOUNT_ROLES).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16).max(128),
  password: z.string().min(4).max(72),
});

export const superPasswordActionSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["send-password", "send-reset"]),
  password: z
    .string()
    .max(72)
    .optional()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : undefined;
    })
    .pipe(z.string().min(4).max(72).optional()),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4).max(72),
  displayName: z.string().min(2).max(80),
  phone: z.string().max(40),
  organization: z.string().max(120),
  role: z.enum(REGISTER_ROLES),
  languagePref: z.enum(["en", "zh-TW", "id", "vi", "tl", "th"]),
  deskKind: z.enum(["COUNSELOR", "MEDICAL", "LEGAL"]),
});

export const profileSchema = z.object({
  displayName: z.string().min(2).max(80).optional(),
  phone: z.string().max(40).optional(),
  organization: z.string().max(120).optional(),
  languagePref: z.enum(["en", "zh-TW", "id", "vi", "tl", "th"]).optional(),
  password: z.string().min(4).max(72).optional(),
});

export const admitSchema = z.object({
  id: z.string().min(1),
  staffStatus: z.enum(["PENDING", "ADMITTED", "REJECTED"]),
});

export const clinicSchema = z.object({
  name: z.string().min(2).max(160),
  address: z.string().min(4).max(240),
  phone: z.string().min(6).max(40),
  hasInterpreter: z.boolean(),
  languagesSupported: z.array(z.string().min(2).max(12)).min(1).max(12),
});

export const clinicPatchSchema = clinicSchema.partial().extend({
  id: z.string().min(1),
});

export const guideSchema = z.object({
  category: z.enum(["HEALTH", "SAFETY", "HOME_COUNTRY"]),
  language: z.string().min(2).max(12),
  title: z.string().min(2).max(160),
  content: z.string().min(4).max(8000),
  imageUrl: z.string().max(240).optional().nullable(),
});

export const guidePatchSchema = guideSchema.partial().extend({
  id: z.string().min(1),
});

export const userRoleSchema = z.object({
  id: z.string().min(1),
  role: z.enum(ACCOUNT_ROLES),
});

export const checkInSchema = z.object({
  moodScore: z.coerce.number().int().min(1).max(5),
  stressLevel: z.coerce.number().int().min(1).max(5),
  energyScore: z.coerce.number().int().min(1).max(5).optional().default(3),
  sleepScore: z.coerce.number().int().min(1).max(5).optional().default(3),
  breathCycles: z.coerce.number().int().min(0).max(8).optional().default(0),
  breathOutcome: z.enum(["finished", "difficulty", ""]).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
  language: z.string().min(2).max(12).optional().default("en"),
});

export const chatCreateSchema = z.object({
  language: z.enum(["en", "zh-TW", "id", "vi", "tl", "th"]),
  kind: z.enum(["COUNSELOR", "MEDICAL", "LEGAL"]),
  visitorKey: z.string().min(8).max(80).optional(),
  staffId: z.string().min(1).optional(),
});

export const chatActivateSchema = z.object({
  id: z.string().min(1),
  staffId: z.string().min(1).optional(),
});

export const chatMessageSchema = z.object({
  sessionId: z.string().min(1),
  body: z.string().min(1).max(2000),
});

export const announcementSchema = z.object({
  title: z.string().min(2).max(160),
  body: z.string().min(2).max(8000),
  language: z.string().min(2).max(12).default("all"),
  published: z.boolean().default(true),
  mediaUrl: z.string().max(2048).nullable().optional(),
  mediaKind: z.enum(["image", "video"]).nullable().optional(),
});

export const announcementPatchSchema = announcementSchema.partial().extend({
  id: z.string().min(1),
});

export const heroMediaSchema = z.object({
  mediaUrl: z.string().min(4).max(240),
  mediaKind: z.enum(["image", "video"]),
});

export const navMenuItemSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  groupId: z.enum(["about", "news", "services", "international", "support"]),
  label: z.string().min(1).max(80),
  kind: z.enum(["INTERNAL", "EXTERNAL", "ACTION", "DOCUMENT"]),
  target: z.string().min(1).max(400),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  enabled: z.boolean().default(true),
});

export const navMenuDeleteSchema = z.object({
  id: z.string().min(1),
});

export const homeIconPatchSchema = z.object({
  id: z.string().min(1).optional(),
  iconKey: z.enum([
    "emergency",
    "chat",
    "check-in",
    "health",
    "safety",
    "community",
    "home-support",
    "staff",
  ]),
  enabled: z.boolean(),
  href: z.string().min(1).max(240),
  labelOverride: z.string().max(80).default(""),
  hintOverride: z.string().max(160).default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const communityGroupSchema = z.object({
  name: z.string().min(2).max(160),
  city: z.string().min(2).max(80),
  interest: z.string().min(2).max(120),
  memberCount: z.coerce.number().int().min(0).max(9999),
  vettedBy: z.string().min(2).max(120),
});

export const communityEventSchema = z.object({
  title: z.string().min(2).max(160),
  when: z.string().min(2).max(80),
  city: z.string().min(2).max(120),
  host: z.string().min(2).max(120),
  spots: z.coerce.number().int().min(0).max(999),
  mediaUrl: z.string().max(2048).nullable().optional(),
  mediaKind: z.enum(["image", "video"]).nullable().optional(),
});

export const personCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4).max(72),
  displayName: z.string().min(2).max(80),
  phone: z.string().max(40).optional().default(""),
  organization: z.string().max(120).optional().default(""),
  role: z.enum(ACCOUNT_ROLES),
  languagePref: z.enum(["en", "zh-TW", "id", "vi", "tl", "th"]),
  deskKind: z.enum(["COUNSELOR", "MEDICAL", "LEGAL"]).optional().default("COUNSELOR"),
  staffStatus: z.enum(["PENDING", "ADMITTED", "REJECTED"]).optional().default("ADMITTED"),
});

export const listQuerySchema = z.object({
  q: z.string().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(8),
  category: z.enum(["HEALTH", "SAFETY", "HOME_COUNTRY"]).optional(),
  language: z.string().max(12).optional(),
  staffStatus: z.enum(["PENDING", "ADMITTED", "REJECTED"]).optional(),
});
