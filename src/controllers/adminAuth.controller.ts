import type { NextFunction, Request, Response } from 'express';

import { AdminAuthService } from '../services/adminAuth.service.js';
import AppError from '../utils/AppError.util.js';

export class AdminAuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body ?? {};

      if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
        throw new AppError('Email and password are required', 400);
      }

      const data = await AdminAuthService.login(email, password);

      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body ?? {};

      if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
        throw new AppError('refreshToken is required', 400);
      }

      const data = await AdminAuthService.refresh(refreshToken);

      res.status(200).json({
        status: 'success',
        message: 'Tokens refreshed',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body ?? {};

      if (refreshToken !== undefined && typeof refreshToken !== 'string') {
        throw new AppError('refreshToken must be a string', 400);
      }

      const data = await AdminAuthService.logout(req.admin!.id, refreshToken || undefined);

      res.status(200).json({
        status: 'success',
        message: 'Logout successful',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static getProfile(req: Request, res: Response) {
    res.status(200).json({
      status: 'success',
      message: 'Admin profile fetched',
      data: req.admin,
    });
  }
}
