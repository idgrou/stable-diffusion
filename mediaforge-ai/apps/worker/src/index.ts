import cron from 'node-cron';
import winston from 'winston';
import { agentQueue } from './workers/agentWorker';
import { publishingQueue } from './workers/publishingWorker';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

logger.info('MediaForge AI Worker starting...');

cron.schedule('* * * * *', async () => {
  try {
    await publishingQueue.add('check-scheduled', {}, { removeOnComplete: true });
  } catch (err) {
    logger.error({ message: 'Failed to schedule check-scheduled job', error: (err as Error).message });
  }
});

cron.schedule('0 */2 * * *', async () => {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const activeAgents = await prisma.agent.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true, organizationId: true, type: true, configuration: true, schedule: true },
    });

    logger.info({ message: `Scheduling ${activeAgents.length} active agents` });

    for (const agent of activeAgents) {
      await agentQueue.add('execute-agent', {
        agentId: agent.id,
        organizationId: agent.organizationId,
        type: agent.type,
        configuration: agent.configuration,
      });
    }

    await prisma.$disconnect();
  } catch (err) {
    logger.error({ message: 'Failed to execute agents', error: (err as Error).message });
  }
});

logger.info('Worker started. Listening for jobs...');

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down worker');
  await agentQueue.close();
  await publishingQueue.close();
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  logger.error({ message: 'Unhandled rejection in worker', reason });
});
