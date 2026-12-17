import { AdminRole } from '@prisma/client';

import prisma from '../src/config/db.config.js';
import { hashPassword } from '../src/utils/password.util.js';

const permissions = [
  { name: 'admins:manage', description: 'Create, update and delete admins' },
  { name: 'temples:manage', description: 'Manage temples and temple admin assignments' },
  { name: 'poojas:manage', description: 'Manage poojas and seva listings' },
  { name: 'bookings:manage', description: 'Manage devotee bookings' },
  { name: 'donations:manage', description: 'Manage donations and donation status' },
  { name: 'events:manage', description: 'Manage temple events' },
  { name: 'content:manage', description: 'Manage temple content and announcements' },
  { name: 'reports:view', description: 'View reports and analytics' },
];

async function main() {
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: { description: permission.description },
      create: permission,
    });
  }
  console.log(`Seeded ${permissions.length} permissions`);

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
