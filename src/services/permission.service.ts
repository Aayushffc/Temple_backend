import prisma from '../config/db.config.js';

export class PermissionService {
  static list() {
    return prisma.permission.findMany({
      orderBy: { name: 'asc' },
    });
  }
}
