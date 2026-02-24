import Bull from 'bull';
import { PrismaClient } from '@prisma/client';
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

const prisma = new PrismaClient();
const REDIS_URL = process.env.REDIS_URL || 'redis://:redis_secret@localhost:6379';

const publishingQueue = new Bull('publishing', REDIS_URL);

publishingQueue.process('publish-post', async (job) => {
  const { postId, organizationId } = job.data;
  logger.info({ message: 'Publishing post', postId });

  const post = await prisma.scheduledPost.findUnique({
    where: { id: postId },
    include: { socialAccount: true },
  });

  if (!post) {
    logger.warn({ message: 'Post not found', postId });
    return;
  }

  if (post.status !== 'PENDING') {
    logger.info({ message: 'Post already processed', postId, status: post.status });
    return;
  }

  try {
    await prisma.scheduledPost.update({
      where: { id: postId },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        platformPostId: `mock_${Date.now()}`,
      },
    });

    await prisma.content.update({
      where: { id: post.contentId },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });

    logger.info({ message: 'Post published successfully', postId, platform: post.platform });
  } catch (err) {
    logger.error({ message: 'Failed to publish post', postId, error: (err as Error).message });

    await prisma.scheduledPost.update({
      where: { id: postId },
      data: { status: 'FAILED', errorMessage: (err as Error).message },
    });

    throw err;
  }
});

publishingQueue.process('check-scheduled', async (_job) => {
  const now = new Date();
  const duePosts = await prisma.scheduledPost.findMany({
    where: {
      status: 'PENDING',
      scheduledAt: { lte: now },
    },
    take: 50,
  });

  logger.info({ message: `Found ${duePosts.length} due posts for publishing` });

  for (const post of duePosts) {
    await publishingQueue.add('publish-post', {
      postId: post.id,
      organizationId: post.organizationId,
    }, { priority: 1 });
  }
});

publishingQueue.on('failed', (job, err) => {
  logger.error({ message: 'Publishing job failed', jobId: job.id, error: err.message });
});

export { publishingQueue };
