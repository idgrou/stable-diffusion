import { SocialPlatform } from './social';

export enum AgentType {
  AFFILIATE_MARKETER = 'AFFILIATE_MARKETER',
  NEWS_CURATOR = 'NEWS_CURATOR',
  COMMUNITY_MANAGER = 'COMMUNITY_MANAGER',
  TRAFFIC_GENERATOR = 'TRAFFIC_GENERATOR',
  SEO_OPTIMIZER = 'SEO_OPTIMIZER',
  CONTENT_SCHEDULER = 'CONTENT_SCHEDULER',
}

export enum AgentStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ERROR = 'ERROR',
  INITIALIZING = 'INITIALIZING',
  STOPPED = 'STOPPED',
}

export interface AutomationAgent {
  id: string;
  organizationId: string;
  type: AgentType;
  name: string;
  description: string;
  status: AgentStatus;
  configuration: AgentConfiguration;
  schedule: AgentSchedule;
  goals: AgentGoal[];
  metrics: AgentMetrics;
  lastRunAt?: Date;
  nextRunAt?: Date;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AgentConfiguration {
  contentNiches: string[];
  targetPlatforms: SocialPlatform[];
  targetSocialAccountIds: string[];
  postingFrequency: PostingFrequency;
  contentStyle: 'professional' | 'casual' | 'humorous' | 'educational';
  autoEngagement: boolean;
  seoOptimization: boolean;
  humanEscalationThreshold: number;
  maxDailyActions: number;
  allowedActionTypes: string[];
  affiliateNetworks?: string[];
  rssFeeds?: string[];
  keywords?: string[];
  geoTargeting?: string[];
}

export interface PostingFrequency {
  postsPerDay: number;
  preferredHours: number[];
  preferredDays: number[];
  timezone: string;
}

export interface AgentSchedule {
  cronExpression: string;
  timezone: string;
  isActive: boolean;
}

export interface AgentGoal {
  type: 'engagement' | 'followers' | 'clicks' | 'conversions' | 'revenue';
  target: number;
  period: 'daily' | 'weekly' | 'monthly';
  currentValue: number;
}

export interface AgentMetrics {
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  contentGenerated: number;
  postsPublished: number;
  engagementDriven: number;
  revenueGenerated: number;
  lastUpdated: Date;
}

export interface AgentExecutionLog {
  id: string;
  agentId: string;
  organizationId: string;
  action: string;
  status: 'SUCCESS' | 'FAILURE' | 'SKIPPED';
  details: Record<string, unknown>;
  errorMessage?: string;
  confidenceScore: number;
  wasAutonomous: boolean;
  executedAt: Date;
}
