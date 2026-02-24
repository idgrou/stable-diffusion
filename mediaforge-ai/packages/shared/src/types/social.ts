export enum SocialPlatform {
  TWITTER = 'TWITTER',
  LINKEDIN = 'LINKEDIN',
  FACEBOOK = 'FACEBOOK',
  INSTAGRAM = 'INSTAGRAM',
  YOUTUBE = 'YOUTUBE',
  TIKTOK = 'TIKTOK',
  PINTEREST = 'PINTEREST',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  DISCONNECTED = 'DISCONNECTED',
  EXPIRED = 'EXPIRED',
  SUSPENDED = 'SUSPENDED',
  RATE_LIMITED = 'RATE_LIMITED',
}

export interface SocialAccount {
  id: string;
  organizationId: string;
  platform: SocialPlatform;
  accountId: string;
  username: string;
  displayName: string;
  profileUrl: string;
  avatarUrl?: string;
  status: AccountStatus;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  tokenExpiresAt?: Date;
  scopes: string[];
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduledPost {
  id: string;
  organizationId: string;
  contentId: string;
  socialAccountId: string;
  platform: SocialPlatform;
  content: string;
  mediaUrls?: string[];
  scheduledAt: Date;
  publishedAt?: Date;
  status: 'PENDING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
  errorMessage?: string;
  platformPostId?: string;
  engagementMetrics?: PostEngagementMetrics;
  createdAt: Date;
}

export interface PostEngagementMetrics {
  likes: number;
  comments: number;
  shares: number;
  views: number;
  clicks: number;
  reach: number;
  impressions: number;
  updatedAt: Date;
}

export interface UnifiedInboxMessage {
  id: string;
  platform: SocialPlatform;
  socialAccountId: string;
  externalId: string;
  type: 'COMMENT' | 'MENTION' | 'DM' | 'REPLY';
  authorName: string;
  authorUsername: string;
  authorAvatarUrl?: string;
  content: string;
  sentiment?: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  sentimentScore?: number;
  isRead: boolean;
  isReplied: boolean;
  autoReplyEnabled: boolean;
  parentPostId?: string;
  receivedAt: Date;
}

export interface AutoReplyRule {
  id: string;
  organizationId: string;
  platform?: SocialPlatform;
  name: string;
  triggers: string[];
  responseTemplate: string;
  isActive: boolean;
  matchType: 'KEYWORD' | 'SENTIMENT' | 'ALL';
  minSentimentScore?: number;
  createdAt: Date;
}
