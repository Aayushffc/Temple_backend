import { Router } from 'express';

import { AdminController } from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

// All admin management endpoints are restricted to SUPER_ADMIN.
router.use(authenticate, authorize('SUPER_ADMIN'));

router.post('/', AdminController.create);
router.get('/', AdminController.list);
router.get('/:id', AdminController.getById);
router.put('/:id', AdminController.update);
router.delete('/:id', AdminController.remove);
router.patch('/:id/role', AdminController.assignRole);
router.patch('/:id/status', AdminController.setStatus);
router.patch('/:id/permissions', AdminController.setPermissions);

export default router;
