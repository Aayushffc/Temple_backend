import { type AdminRole, type Prisma } from '@prisma/client';

import prisma from '../config/db.config.js';
import AppError from '../utils/AppError.util.js';
import { hashPassword } from '../utils/password.util.js';

export const publicAdminSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  permissions: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AdminSelect;

type CreateAdminInput = {
  name: string;
  email: string;
  password: string;
  role?: AdminRole;
  permissions?: string[];
};

type UpdateAdminInput = {
  name?: string;
  email?: string;
};

const assertPermissionsExist = async (permissions: string[]) => {
  const unique = [...new Set(permissions)];

  if (unique.length === 0) {
    return unique;
  }

  const found = await prisma.permission.findMany({
    where: { name: { in: unique } },
    select: { name: true },
  });

  const foundNames = new Set(found.map((permission) => permission.name));
  const missing = unique.filter((name) => !foundNames.has(name));

  if (missing.length > 0) {
    throw new AppError(`Unknown permission(s): ${missing.join(', ')}`, 400);
  }

  return unique;
};

export class AdminService {
  static list() {
    return prisma.admin.findMany({
      select: publicAdminSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getById(id: string) {
    const admin = await prisma.admin.findUnique({
      where: { id },
      select: publicAdminSelect,
    });

    if (!admin) {
      throw new AppError('Admin not found', 404);
    }

    return admin;
  }

  static async create(data: CreateAdminInput) {
    const passwordHash = await hashPassword(data.password);
    const permissions = await assertPermissionsExist(data.permissions ?? []);

    return prisma.admin.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        passwordHash,
        role: data.role ?? 'ADMIN',
        permissions,
      },
      select: publicAdminSelect,
    });
  }

  static async update(id: string, data: UpdateAdminInput) {
    await AdminService.getById(id);

    return prisma.admin.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
      },
      select: publicAdminSelect,
    });
  }

  static async remove(id: string, currentAdminId: string) {
    if (id === currentAdminId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    await AdminService.getById(id);
    await prisma.admin.delete({ where: { id } });

    return { id };
  }

  static async assignRole(id: string, role: AdminRole, currentAdminId: string) {
    if (id === currentAdminId) {
      throw new AppError('You cannot change your own role', 400);
    }

    await AdminService.getById(id);

    return prisma.admin.update({
      where: { id },
      data: { role },
      select: publicAdminSelect,
    });
  }

  static async setActive(id: string, isActive: boolean, currentAdminId: string) {
    if (id === currentAdminId && !isActive) {
      throw new AppError('You cannot deactivate your own account', 400);
    }

    await AdminService.getById(id);

    return prisma.admin.update({
      where: { id },
      data: { isActive },
      select: publicAdminSelect,
    });
  }

  static async setPermissions(id: string, permissions: string[]) {
    await AdminService.getById(id);
    const validPermissions = await assertPermissionsExist(permissions);

    return prisma.admin.update({
      where: { id },
      data: { permissions: validPermissions },
      select: publicAdminSelect,
    });
  }
}
