import { env } from './config/env.js';

import app from './app.js';
import prisma from './config/db.config.js';

const server = app.listen(env.port, () => {
  console.log(`[SERVER] Running in ${env.nodeEnv} on http://localhost:${env.port}`);
});

const SHUTDOWN_TIMEOUT_MS = 10_000;
let shuttingDown = false;

async function gracefulShutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[SERVER] ${signal} received, shutting down...`);

  const forceTimer = setTimeout(() => {
    console.error('[SERVER] Shutdown timed out; forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  server.close(async () => {
    try {
      await prisma.$disconnect();
    } catch (error) {
      console.error('[SERVER] Prisma disconnect error:', error);
    }
    clearTimeout(forceTimer);
    console.log('[SERVER] Shutdown complete');
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});
