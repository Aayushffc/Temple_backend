import { Router } from 'express';

import adminAuthRouter from './adminAuth.routes.js';
import adminRouter from './admin.routes.js';
import permissionRouter from './permission.routes.js';
import templeRouter from './temple.routes.js';

const mainRouter = Router();

mainRouter.use('/admin/auth', adminAuthRouter);
mainRouter.use('/admin/permissions', permissionRouter);
mainRouter.use('/admins', adminRouter);
mainRouter.use('/temples', templeRouter);

export default mainRouter;
