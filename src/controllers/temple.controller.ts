import type { NextFunction, Request, Response } from 'express';

import { TempleService } from '../services/temple.service.js';
import AppError from '../utils/AppError.util.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const optionalStringFields = [
  'description',
  'address',
  'city',
  'state',
  'pincode',
  'phone',
  'email',
] as const;

const pickOptionalStrings = (body: Record<string, unknown>) => {
  const result: Partial<Record<(typeof optionalStringFields)[number], string>> = {};

  for (const field of optionalStringFields) {
    const value = body[field];
    if (value === undefined) continue;
    if (typeof value !== 'string') {
      throw new AppError(`${field} must be a string`, 400);
    }
    if (field === 'email' && value.trim() && !EMAIL_REGEX.test(value.trim())) {
      throw new AppError('A valid email is required', 400);
    }
    result[field] = value;
  }

  return result;
};

export class TempleController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body ?? {};

      if (typeof body.name !== 'string' || !body.name.trim()) {
        throw new AppError('name is required', 400);
      }
      if (body.isActive !== undefined && typeof body.isActive !== 'boolean') {
        throw new AppError('isActive must be a boolean', 400);
      }

      const data = await TempleService.create({
        name: body.name,
        isActive: body.isActive,
        ...pickOptionalStrings(body),
      });

      res.status(201).json({
        status: 'success',
        message: 'Temple created',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await TempleService.list(req.admin!);

      res.status(200).json({
        status: 'success',
        message: 'Temples fetched',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await TempleService.assertAccess(req.params.id as string, req.admin!);

      res.status(200).json({
        status: 'success',
        message: 'Temple fetched',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body ?? {};
      const id = req.params.id as string;

      if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim())) {
        throw new AppError('name must be a non-empty string', 400);
      }

      const optional = pickOptionalStrings(body);
      if (body.name === undefined && Object.keys(optional).length === 0) {
        throw new AppError('Provide at least one field to update', 400);
      }

      await TempleService.assertAccess(id, req.admin!);
      const data = await TempleService.update(id, {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...optional,
      });

      res.status(200).json({
        status: 'success',
        message: 'Temple updated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await TempleService.remove(req.params.id as string);

      res.status(200).json({
        status: 'success',
        message: 'Temple deleted',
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

      const data = await TempleService.setActive(req.params.id as string, isActive);

      res.status(200).json({
        status: 'success',
        message: isActive ? 'Temple activated' : 'Temple deactivated',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async assignAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const { adminId } = req.body ?? {};

      if (typeof adminId !== 'string' || !adminId.trim()) {
        throw new AppError('adminId is required', 400);
      }

      const data = await TempleService.assignAdmin(req.params.id as string, adminId.trim());

      res.status(200).json({
        status: 'success',
        message: 'Admin assigned to temple',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async removeAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await TempleService.removeAdmin(
        req.params.id as string,
        req.params.adminId as string,
      );

      res.status(200).json({
        status: 'success',
        message: 'Admin removed from temple',
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
