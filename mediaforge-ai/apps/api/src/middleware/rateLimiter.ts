import rateLimit from 'express-rate-limit';
import { RATE_LIMITS } from '../../../packages/shared/src/constants';

export const authLimiter = rateLimit({
  windowMs: RATE_LIMITS.AUTH.windowMs,
  max: RATE_LIMITS.AUTH.max,
  message: { success: false, error: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: RATE_LIMITS.API.windowMs,
  max: RATE_LIMITS.API.max,
  message: { success: false, error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.organizationId || req.ip || 'unknown',
});

export const contentGenerationLimiter = rateLimit({
  windowMs: RATE_LIMITS.CONTENT_GENERATION.windowMs,
  max: RATE_LIMITS.CONTENT_GENERATION.max,
  message: { success: false, error: 'Content generation rate limit exceeded' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.organizationId || req.ip || 'unknown',
});
