import type { NextFunction, Request, Response } from 'express';

import { PermissionService } from '../services/permission.service.js';

export class PermissionController {
  static async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await PermissionService.list();

      res.status(200).json({
        status: 'success',
        message: 'Permissions fetched',
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
