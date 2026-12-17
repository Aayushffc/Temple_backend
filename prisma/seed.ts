import { AdminRole } from '@prisma/client';

import prisma from '../src/config/db.config.js';
import { hashPassword } from '../src/utils/password.util.js';

async function main() {
  const name = process.env.ADMIN_NAME ?? 'Super Admin';
  const email = (process.env.ADMIN_EMAIL ?? 'admin@temple.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@12345';

  const passwordHash = await hashPassword(password);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: { name, passwordHash, role: AdminRole.SUPER_ADMIN, isActive: true },
    create: { name, email, passwordHash, role: AdminRole.SUPER_ADMIN },
  });

  console.log(`Seeded admin: ${admin.email} (${admin.role})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
