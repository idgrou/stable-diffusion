export const PLAN_LIMITS = {
  FREE: {
    aiTokensPerMonth: 50000,
    socialAccounts: 2,
    contentPiecesPerMonth: 10,
    agents: 0,
    campaigns: 1,
    teamMembers: 1,
  },
  STARTER: {
    aiTokensPerMonth: 500000,
    socialAccounts: 5,
    contentPiecesPerMonth: 100,
    agents: 2,
    campaigns: 5,
    teamMembers: 3,
  },
  PRO: {
    aiTokensPerMonth: 2000000,
    socialAccounts: 15,
    contentPiecesPerMonth: 500,
    agents: 10,
    campaigns: 20,
    teamMembers: 10,
  },
  AGENCY: {
    aiTokensPerMonth: 10000000,
    socialAccounts: 50,
    contentPiecesPerMonth: 2000,
    agents: 50,
    campaigns: 100,
    teamMembers: 30,
  },
  ENTERPRISE: {
    aiTokensPerMonth: -1,
    socialAccounts: -1,
    contentPiecesPerMonth: -1,
    agents: -1,
    campaigns: -1,
    teamMembers: -1,
  },
} as const;

export const CONTENT_DEFAULTS = {
  ARTICLE_MIN_WORDS: 2000,
  ARTICLE_MAX_WORDS: 5000,
  SOCIAL_POST_MAX_CHARS: {
    TWITTER: 280,
    LINKEDIN: 3000,
    FACEBOOK: 63206,
    INSTAGRAM: 2200,
  },
} as const;

export const QUEUE_NAMES = {
  CONTENT_GENERATION: 'content-generation',
  PUBLISHING: 'publishing',
  AGENT_EXECUTION: 'agent-execution',
  NOTIFICATION: 'notification',
  SEO_OPTIMIZATION: 'seo-optimization',
  ANALYTICS_SYNC: 'analytics-sync',
} as const;

export const AGENT_CONFIDENCE_THRESHOLD = 0.75;

export const RATE_LIMITS = {
  AUTH: { windowMs: 15 * 60 * 1000, max: 10 },
  API: { windowMs: 60 * 1000, max: 100 },
  CONTENT_GENERATION: { windowMs: 60 * 1000, max: 10 },
} as const;
