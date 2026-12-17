import { Router } from 'express';

import { AdminAuthController } from '../controllers/adminAuth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', AdminAuthController.login);
router.post('/refresh', AdminAuthController.refresh);
router.post('/logout', authenticate, AdminAuthController.logout);
router.get('/me', authenticate, AdminAuthController.getProfile);

export default router;
