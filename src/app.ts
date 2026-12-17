import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';

import { swaggerSpec } from './config/swagger.config.js';
import globalErrorHandler from './middlewares/globalErrorHandler.js';
import mainRouter from './routes/index.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Temple Backend is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Temple Backend is healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Temple Backend API Docs',
  }),
);

app.use('/api', mainRouter);

app.use(globalErrorHandler);

export default app;
