import { Router } from 'express';

import { TempleController } from '../controllers/temple.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', TempleController.list);
router.get('/:id', TempleController.getById);
router.put('/:id', TempleController.update);

router.post('/', authorize('SUPER_ADMIN'), TempleController.create);
router.delete('/:id', authorize('SUPER_ADMIN'), TempleController.remove);
router.patch('/:id/status', authorize('SUPER_ADMIN'), TempleController.setStatus);
router.post('/:id/admins', authorize('SUPER_ADMIN'), TempleController.assignAdmin);
router.delete('/:id/admins/:adminId', authorize('SUPER_ADMIN'), TempleController.removeAdmin);

export default router;
