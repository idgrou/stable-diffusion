import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ContentType, AiModel, SocialPlatform, AgentType, CampaignGoalType } from '../../../packages/shared/src/types';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(2).max(100),
  organizationName: z.string().min(2).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const generateContentSchema = z.object({
  type: z.nativeEnum(ContentType),
  prompt: z.string().min(10).max(5000),
  platform: z.string().optional(),
  aiModel: z.nativeEnum(AiModel).optional(),
  options: z.object({
    wordCount: z.number().min(100).max(10000).optional(),
    tone: z.enum(['professional', 'casual', 'humorous', 'educational', 'persuasive']).optional(),
    targetAudience: z.string().max(200).optional(),
    includeHashtags: z.boolean().optional(),
    includeSeo: z.boolean().optional(),
    focusKeyword: z.string().max(100).optional(),
    language: z.string().max(10).optional(),
  }).optional(),
});

export const createAgentSchema = z.object({
  type: z.nativeEnum(AgentType),
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  configuration: z.object({
    contentNiches: z.array(z.string()).min(1),
    targetPlatforms: z.array(z.nativeEnum(SocialPlatform)).min(1),
    targetSocialAccountIds: z.array(z.string()).optional().default([]),
    postingFrequency: z.object({
      postsPerDay: z.number().min(1).max(50),
      preferredHours: z.array(z.number().min(0).max(23)).optional().default([]),
      preferredDays: z.array(z.number().min(0).max(6)).optional().default([]),
      timezone: z.string().default('UTC'),
    }),
    contentStyle: z.enum(['professional', 'casual', 'humorous', 'educational']).default('professional'),
    autoEngagement: z.boolean().default(false),
    seoOptimization: z.boolean().default(true),
    humanEscalationThreshold: z.number().min(0).max(1).default(0.75),
    maxDailyActions: z.number().min(1).max(1000).default(50),
    allowedActionTypes: z.array(z.string()).optional().default([]),
    affiliateNetworks: z.array(z.string()).optional(),
    rssFeeds: z.array(z.string()).optional(),
    keywords: z.array(z.string()).optional(),
    geoTargeting: z.array(z.string()).optional(),
  }),
  schedule: z.object({
    cronExpression: z.string().default('0 */2 * * *'),
    timezone: z.string().default('UTC'),
    isActive: z.boolean().default(true),
  }).optional(),
  goals: z.array(z.object({
    type: z.enum(['engagement', 'followers', 'clicks', 'conversions', 'revenue']),
    target: z.number().positive(),
    period: z.enum(['daily', 'weekly', 'monthly']),
  })).optional().default([]),
});

export const createCampaignSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  goalType: z.nativeEnum(CampaignGoalType),
  targetPlatforms: z.array(z.nativeEnum(SocialPlatform)).min(1),
  contentTypes: z.array(z.nativeEnum(ContentType)).min(1),
  budget: z.number().positive().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  schedule: z.object({
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).default('WEEKLY'),
    postsPerPeriod: z.number().min(1).max(100).default(7),
    optimalTimeEnabled: z.boolean().default(true),
    timezone: z.string().default('UTC'),
    blackoutDays: z.array(z.string()).optional(),
  }).optional(),
  isAutomated: z.boolean().default(false),
  agentIds: z.array(z.string()).optional().default([]),
});

export const schedulePostSchema = z.object({
  contentId: z.string().uuid(),
  socialAccountId: z.string().uuid(),
  content: z.string().min(1).max(63206),
  mediaUrls: z.array(z.string().url()).optional().default([]),
  scheduledAt: z.string().datetime(),
});

export function validate(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: result.error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }
    req.body = result.data;
    next();
  };
}
