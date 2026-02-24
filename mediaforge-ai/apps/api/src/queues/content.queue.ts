import Bull from 'bull';
import { config } from '../config';
import { QUEUE_NAMES } from '../../../packages/shared/src/constants';

export const contentQueue = new Bull(QUEUE_NAMES.CONTENT_GENERATION, config.redis.url, {
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export const publishingQueue = new Bull(QUEUE_NAMES.PUBLISHING, config.redis.url, {
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 200,
    removeOnFail: 100,
  },
});
