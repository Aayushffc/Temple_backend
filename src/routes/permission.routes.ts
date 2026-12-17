import { Router } from 'express';

import { PermissionController } from '../controllers/permission.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authenticate, PermissionController.list);

export default router;
