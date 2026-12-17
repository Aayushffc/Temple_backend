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

    return prisma.admin.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        passwordHash,
        role: data.role ?? 'ADMIN',
        permissions: [...new Set(data.permissions ?? [])],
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

    return prisma.admin.update({
      where: { id },
      data: { permissions: [...new Set(permissions)] },
      select: publicAdminSelect,
    });
  }
}
