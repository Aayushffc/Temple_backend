import { Router } from 'express';

import adminAuthRouter from './adminAuth.routes.js';
import adminRouter from './admin.routes.js';

const mainRouter = Router();

mainRouter.use('/admin/auth', adminAuthRouter);
mainRouter.use('/admins', adminRouter);

export default mainRouter;
