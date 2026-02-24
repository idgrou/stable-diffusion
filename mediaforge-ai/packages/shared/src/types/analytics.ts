import { SocialPlatform } from './social';

export interface DashboardMetrics {
  totalPosts: number;
  totalReach: number;
  totalEngagement: number;
  engagementRate: number;
  followerGrowth: number;
  followerGrowthPercent: number;
  contentGenerated: number;
  aiTokensUsed: number;
  activeAgents: number;
  activeCampaigns: number;
  revenueGenerated: number;
  period: 'today' | '7days' | '30days' | '90days';
}

export interface PlatformAnalytics {
  platform: SocialPlatform;
  followers: number;
  followersChange: number;
  posts: number;
  reach: number;
  impressions: number;
  engagement: number;
  engagementRate: number;
  clicks: number;
  topPost?: TopPost;
}

export interface TopPost {
  id: string;
  content: string;
  platform: SocialPlatform;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  publishedAt: Date;
}

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  platform?: SocialPlatform;
}

export interface AnalyticsReport {
  id: string;
  organizationId: string;
  name: string;
  period: { start: Date; end: Date };
  platforms: SocialPlatform[];
  metrics: DashboardMetrics;
  platformBreakdown: PlatformAnalytics[];
  topContent: TopPost[];
  insights: string[];
  generatedAt: Date;
}

export interface SeoRanking {
  keyword: string;
  currentRank: number;
  previousRank: number;
  url: string;
  searchVolume: number;
  difficulty: number;
  updatedAt: Date;
}
