import { createApp } from './app.js';
import { env } from './shared/config/env.js';
import { prisma } from './shared/prisma/client.js';

async function bootstrap(): Promise<void> {
  // Verify DB connection before accepting traffic
  await prisma.$connect();
  console.info('[server] Database connection established.');

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.info(`[server] CarbonSite API running on http://localhost:${env.port}`);
    console.info(`[server] Environment: ${env.nodeEnv}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string): Promise<void> => {
    console.info(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      console.info('[server] Database connection closed. Bye!');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((err: unknown) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
