import Bull from 'bull';
import { config } from '../config';
import { QUEUE_NAMES } from '../../../packages/shared/src/constants';

export const agentQueue = new Bull(QUEUE_NAMES.AGENT_EXECUTION, config.redis.url, {
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 10000 },
    removeOnComplete: 500,
    removeOnFail: 100,
  },
});

export const notificationQueue = new Bull(QUEUE_NAMES.NOTIFICATION, config.redis.url, {
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 1000,
    removeOnFail: 200,
  },
});

export const seoQueue = new Bull(QUEUE_NAMES.SEO_OPTIMIZATION, config.redis.url, {
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 30000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export const analyticsQueue = new Bull(QUEUE_NAMES.ANALYTICS_SYNC, config.redis.url, {
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});
