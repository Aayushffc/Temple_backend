import type { AdminRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string;
        name: string;
        email: string;
        role: AdminRole;
        permissions: string[];
        isActive: boolean;
        lastLoginAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
      };
    }
  }
}

export {};
