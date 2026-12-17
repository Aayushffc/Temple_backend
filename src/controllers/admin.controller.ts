import { AdminRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

import { AdminService } from '../services/admin.service.js';
import AppError from '../utils/AppError.util.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const parseRole = (value: unknown): AdminRole => {
  if (typeof value !== 'string' || !Object.values(AdminRole).includes(value as AdminRole)) {
    throw new AppError(`role must be one of: ${Object.values(AdminRole).join(', ')}`, 400);
  }
  return value as AdminRole;
};

const parsePermissions = (value: unknown): string[] => {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) {
    throw new AppError('permissions must be an array of non-empty strings', 400);
  }
  return (value as string[]).map((item) => item.trim());
};

export class AdminController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, role, permissions } = req.body ?? {};

      if (typeof name !== 'string' || !name.trim()) {
        throw new AppError('name is required', 400);
      }
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new AppError('A valid email is required', 400);
      }
      if (typeof password !== 'string' || password.length < 8) {
        throw new AppError('password is required and must be at least 8 characters', 400);
      }

      const data = await AdminService.create({
        name,
        email,
        password,
        role: role === undefined ? undefined : parseRole(role),
        permissions: permissions === undefined ? undefined : parsePermissions(permissions),
      });

      res.status(201).json({
        status: 'success',
        message: 'Admin created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.list();

      res.status(200).json({
        status: 'success',
        message: 'Admins fetched',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.getById(req.params.id as string);

      res.status(200).json({
        status: 'success',
        message: 'Admin fetched',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email } = req.body ?? {};

      if (name === undefined && email === undefined) {
        throw new AppError('Provide at least one field to update: name, email', 400);
      }
      if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
        throw new AppError('name must be a non-empty string', 400);
      }
      if (email !== undefined && (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()))) {
        throw new AppError('A valid email is required', 400);
      }

      const data = await AdminService.update(req.params.id as string, { name, email });

      res.status(200).json({
        status: 'success',
        message: 'Admin updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AdminService.remove(req.params.id as string, req.admin!.id);

      res.status(200).json({
        status: 'success',
        message: 'Admin deleted',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async assignRole(req: Request, res: Response, next: NextFunction) {
    try {
      const role = parseRole(req.body?.role);
      const data = await AdminService.assignRole(req.params.id as string, role, req.admin!.id);

      res.status(200).json({
        status: 'success',
        message: 'Admin role updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async setStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { isActive } = req.body ?? {};

      if (typeof isActive !== 'boolean') {
        throw new AppError('isActive must be a boolean', 400);
      }

      const data = await AdminService.setActive(req.params.id as string, isActive, req.admin!.id);

      res.status(200).json({
        status: 'success',
        message: isActive ? 'Admin activated' : 'Admin deactivated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async setPermissions(req: Request, res: Response, next: NextFunction) {
    try {
      const permissions = parsePermissions(req.body?.permissions);
      const data = await AdminService.setPermissions(req.params.id as string, permissions);

      res.status(200).json({
        status: 'success',
        message: 'Admin permissions updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
