import { DeskKind, PrismaClient, Role, StaffStatus } from "@prisma/client";
import { hashPassword } from "../lib/password";
import { superAdminEmail, superAdminPassword } from "../lib/super-admin-account";

const prisma = new PrismaClient();

async function main() {
  const email = superAdminEmail();
  const password = superAdminPassword();
  if (!process.env.SUPER_ADMIN_EMAIL || !process.env.SUPER_ADMIN_PASSWORD) {
    process.exit(2);
  }
  const passwordHash = hashPassword(password);
  const data = {
    email,
    passwordHash,
    displayName: "Super Admin",
    role: Role.SUPER_ADMIN,
    languagePref: "en",
    staffStatus: StaffStatus.ADMITTED,
    organization: "Migrant Helpdesk",
    deskKind: DeskKind.COUNSELOR,
  };
  const byEmail = await prisma.user.findUnique({ where: { email } });
  const existingSuper = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
    orderBy: { createdAt: "asc" },
  });
  if (byEmail) {
    await prisma.user.update({
      where: { id: byEmail.id },
      data: {
        passwordHash,
        role: Role.SUPER_ADMIN,
        staffStatus: StaffStatus.ADMITTED,
        displayName: "Super Admin",
        organization: "Migrant Helpdesk",
      },
    });
  } else if (existingSuper) {
    await prisma.user.update({
      where: { id: existingSuper.id },
      data,
    });
  } else {
    await prisma.user.create({ data });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.stdout.write("ok\n");
  })
  .catch(async () => {
    await prisma.$disconnect();
    process.exit(1);
  });
