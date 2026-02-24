import { SocialPlatform } from './social';
import { ContentType } from './content';

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum CampaignGoalType {
  BRAND_AWARENESS = 'BRAND_AWARENESS',
  LEAD_GENERATION = 'LEAD_GENERATION',
  SALES = 'SALES',
  COMMUNITY_GROWTH = 'COMMUNITY_GROWTH',
  TRAFFIC = 'TRAFFIC',
  ENGAGEMENT = 'ENGAGEMENT',
}

export interface Campaign {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: CampaignStatus;
  goalType: CampaignGoalType;
  targetPlatforms: SocialPlatform[];
  contentTypes: ContentType[];
  budget?: number;
  startDate: Date;
  endDate?: Date;
  schedule: CampaignSchedule;
  metrics: CampaignMetrics;
  aiStrategy?: string;
  isAutomated: boolean;
  agentIds: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignSchedule {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  postsPerPeriod: number;
  optimalTimeEnabled: boolean;
  timezone: string;
  blackoutDays?: string[];
}

export interface CampaignMetrics {
  totalPosts: number;
  publishedPosts: number;
  totalReach: number;
  totalImpressions: number;
  totalEngagement: number;
  totalClicks: number;
  totalConversions: number;
  revenue: number;
  roi: number;
  lastUpdated: Date;
}

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  goalType: CampaignGoalType;
  recommendedPlatforms: SocialPlatform[];
  recommendedContentTypes: ContentType[];
  durationDays: number;
  postsPerWeek: number;
  aiStrategyPrompt: string;
  isPublic: boolean;
  usageCount: number;
}
