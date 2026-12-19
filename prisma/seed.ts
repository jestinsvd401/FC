import {
  DeskKind,
  PrismaClient,
  Role,
  StaffStatus,
} from "@prisma/client";
import { CLINICS, GUIDES } from "../lib/catalog";
import { COMMUNITY_EVENTS, COMMUNITY_GROUPS } from "../lib/community-catalog";
import { DEFAULT_HOME_ICONS } from "../lib/home-icons";
import { hashPassword } from "../lib/password";
import { superAdminEmail, superAdminPassword } from "../lib/super-admin-account";
import { LOCALES } from "../types/i18n";

const prisma = new PrismaClient();

async function main() {
  await prisma.chatMessage.deleteMany();
  await prisma.checkIn.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.guide.deleteMany();
  await prisma.clinic.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.homeIcon.deleteMany();
  await prisma.communityGroup.deleteMany();
  await prisma.communityEvent.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = hashPassword(process.env.ADMIN_DEMO_PASSWORD ?? "helpdesk-admin");
  const superHash = hashPassword(superAdminPassword());

  const worker = await prisma.user.create({
    data: {
      email: "worker@example.com",
      displayName: "Worker",
      role: Role.WORKER,
      languagePref: "id",
      staffStatus: StaffStatus.ADMITTED,
    },
  });

  await prisma.user.create({
    data: {
      email: "volunteer@example.com",
      displayName: "Volunteer",
      role: Role.VOLUNTEER,
      languagePref: "zh-TW",
      staffStatus: StaffStatus.ADMITTED,
    },
  });

  await prisma.user.create({
    data: {
      email: superAdminEmail(),
      passwordHash: superHash,
      displayName: "Super Admin",
      role: Role.SUPER_ADMIN,
      languagePref: "en",
      staffStatus: StaffStatus.ADMITTED,
      organization: "Migrant Helpdesk",
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@example.com",
      passwordHash,
      displayName: "Helpdesk Admin",
      role: Role.ADMIN,
      languagePref: "en",
      staffStatus: StaffStatus.ADMITTED,
      organization: "Migrant Helpdesk",
    },
  });

  await prisma.user.create({
    data: {
      email: "lang.en@example.com",
      passwordHash,
      displayName: "English desk (pending)",
      role: Role.LANGUAGE_STAFF,
      languagePref: "en",
      staffStatus: StaffStatus.PENDING,
      deskKind: DeskKind.COUNSELOR,
      organization: "Language desk",
    },
  });

  for (const locale of LOCALES) {
    await prisma.user.create({
      data: {
        email: `counselor.${locale.toLowerCase()}@example.com`,
        passwordHash,
        displayName: `Counselor (${locale})`,
        role: Role.LANGUAGE_STAFF,
        languagePref: locale,
        staffStatus: StaffStatus.ADMITTED,
        deskKind: DeskKind.COUNSELOR,
        organization: "Language desk",
      },
    });
  }

  await prisma.user.create({
    data: {
      email: "medical.en@example.com",
      passwordHash,
      displayName: "Medical (en)",
      role: Role.LANGUAGE_STAFF,
      languagePref: "en",
      staffStatus: StaffStatus.ADMITTED,
      deskKind: DeskKind.MEDICAL,
      organization: "Language desk",
    },
  });

  await prisma.user.create({
    data: {
      email: "medical.id@example.com",
      passwordHash,
      displayName: "Medical (id)",
      role: Role.LANGUAGE_STAFF,
      languagePref: "id",
      staffStatus: StaffStatus.ADMITTED,
      deskKind: DeskKind.MEDICAL,
      organization: "Language desk",
    },
  });

  await prisma.user.create({
    data: {
      email: "legal.vi@example.com",
      passwordHash,
      displayName: "Legal (vi)",
      role: Role.LANGUAGE_STAFF,
      languagePref: "vi",
      staffStatus: StaffStatus.ADMITTED,
      deskKind: DeskKind.LEGAL,
      organization: "Language desk",
    },
  });

  await prisma.clinic.createMany({ data: CLINICS });
  await prisma.guide.createMany({ data: GUIDES });
  await prisma.announcement.create({
    data: {
      id: "ann-welcome",
      title: "Welcome to Migrant Helpdesk",
      body: "Use the Home icons for emergency numbers, anonymous chat (Medical, Legal, Counselor), health, safety, community groups, and home-country support.",
      language: "all",
      published: true,
    },
  });
  await prisma.homeIcon.createMany({
    data: DEFAULT_HOME_ICONS.map((item) => ({
      id: `icon-${item.iconKey}`,
      ...item,
    })),
  });
  await prisma.communityGroup.createMany({ data: COMMUNITY_GROUPS });
  await prisma.communityEvent.createMany({
    data: COMMUNITY_EVENTS.map(({ createdAt: _createdAt, mediaUrl: _mediaUrl, mediaKind: _mediaKind, ...event }) => event),
  });

  await prisma.checkIn.create({
    data: {
      workerId: worker.id,
      moodScore: 3,
      stressLevel: 3,
      energyScore: 3,
      sleepScore: 2,
      totalScore: 11,
      resultLevel: "rest",
      notes: "Long shift; worried about overtime pay.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
