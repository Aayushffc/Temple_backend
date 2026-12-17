import { AdminRole, type Prisma } from '@prisma/client';

import prisma from '../config/db.config.js';
import AppError from '../utils/AppError.util.js';

const templeAdminSelect = {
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

export const templeSelect = {
  id: true,
  name: true,
  description: true,
  address: true,
  city: true,
  state: true,
  pincode: true,
  phone: true,
  email: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  admins: {
    select: {
      id: true,
      createdAt: true,
      admin: { select: templeAdminSelect },
    },
  },
} satisfies Prisma.TempleSelect;

type CreateTempleInput = {
  name: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
};

type UpdateTempleInput = {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
};

type RequestingAdmin = { id: string; role: AdminRole };

export class TempleService {
  static list(admin: RequestingAdmin) {
    const where: Prisma.TempleWhereInput | undefined =
      admin.role === AdminRole.SUPER_ADMIN
        ? undefined
        : { admins: { some: { adminId: admin.id } } };

    return prisma.temple.findMany({
      where,
      select: templeSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getById(id: string) {
    const temple = await prisma.temple.findUnique({
      where: { id },
      select: templeSelect,
    });

    if (!temple) {
      throw new AppError('Temple not found', 404);
    }

    return temple;
  }

  /**
   * SUPER_ADMIN has global access to every temple. Other admins can only
   * access temples they are assigned to.
   */
  static async assertAccess(id: string, admin: RequestingAdmin) {
    const temple = await TempleService.getById(id);

    if (admin.role === AdminRole.SUPER_ADMIN) {
      return temple;
    }

    const assignment = await prisma.templeAdmin.findUnique({
      where: { templeId_adminId: { templeId: id, adminId: admin.id } },
    });

    if (!assignment) {
      throw new AppError('You do not have access to this temple', 403);
    }

    return temple;
  }

  static create(data: CreateTempleInput) {
    return prisma.temple.create({
      data: {
        name: data.name.trim(),
        description: data.description,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        phone: data.phone,
        email: data.email?.trim().toLowerCase(),
        isActive: data.isActive ?? true,
      },
      select: templeSelect,
    });
  }

  static async update(id: string, data: UpdateTempleInput) {
    await TempleService.getById(id);

    return prisma.temple.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.state !== undefined ? { state: data.state } : {}),
        ...(data.pincode !== undefined ? { pincode: data.pincode } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
      },
      select: templeSelect,
    });
  }

  static async remove(id: string) {
    await TempleService.getById(id);
    await prisma.temple.delete({ where: { id } });
    return { id };
  }

  static async setActive(id: string, isActive: boolean) {
    await TempleService.getById(id);

    return prisma.temple.update({
      where: { id },
      data: { isActive },
      select: templeSelect,
    });
  }

  static async assignAdmin(templeId: string, adminId: string) {
    await TempleService.getById(templeId);

    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true },
    });

    if (!admin) {
      throw new AppError('Admin not found', 404);
    }

    await prisma.templeAdmin.upsert({
      where: { templeId_adminId: { templeId, adminId } },
      update: {},
      create: { templeId, adminId },
    });

    return TempleService.getById(templeId);
  }

  static async removeAdmin(templeId: string, adminId: string) {
    await TempleService.getById(templeId);

    const deleted = await prisma.templeAdmin.deleteMany({
      where: { templeId, adminId },
    });

    if (deleted.count === 0) {
      throw new AppError('Admin is not assigned to this temple', 404);
    }

    return TempleService.getById(templeId);
  }
}
