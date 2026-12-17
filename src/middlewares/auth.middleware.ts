import { AdminRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

import prisma from '../config/db.config.js';
import AppError from '../utils/AppError.util.js';
import { verifyAccessToken } from '../utils/token.util.js';

const publicAdminSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  permissions: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

/**
 * Verifies the `Authorization: Bearer <accessToken>` header and attaches
 * the current admin to `req.admin`.
 */
export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = header.slice('Bearer '.length).trim();

    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError('Invalid or expired access token', 401);
    }

    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: publicAdminSelect,
    });

    if (!admin || !admin.isActive) {
      throw new AppError('Admin account is not active', 401);
    }

    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Role-based access control. Use after `authenticate`.
 * Example: `router.get('/admins', authenticate, authorize('SUPER_ADMIN'), handler)`
 */
export const authorize =
  (...allowedRoles: AdminRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.admin.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };

/**
 * Fine-grained permission guard. SUPER_ADMIN bypasses permission checks.
 * Example: `router.post('/poojas', authenticate, requirePermission('poojas:manage'), handler)`
 */
export const requirePermission =
  (...requiredPermissions: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) {
      return next(new AppError('Authentication required', 401));
    }

    if (req.admin.role === AdminRole.SUPER_ADMIN) {
      return next();
    }

    const allowed = requiredPermissions.every((permission) =>
      req.admin!.permissions.includes(permission),
    );

    if (!allowed) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };
