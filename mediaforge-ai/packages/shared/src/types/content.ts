export enum ContentType {
  ARTICLE = 'ARTICLE',
  SOCIAL_POST = 'SOCIAL_POST',
  VIDEO_SCRIPT = 'VIDEO_SCRIPT',
  EMAIL = 'EMAIL',
  AD_COPY = 'AD_COPY',
  IMAGE_PROMPT = 'IMAGE_PROMPT',
}

export enum ContentStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
  ARCHIVED = 'ARCHIVED',
}

export enum AiModel {
  GPT4 = 'gpt-4',
  GPT4_TURBO = 'gpt-4-turbo-preview',
  GPT35_TURBO = 'gpt-3.5-turbo',
  CLAUDE3_OPUS = 'claude-3-opus-20240229',
  CLAUDE3_SONNET = 'claude-3-sonnet-20240229',
  CLAUDE3_HAIKU = 'claude-3-haiku-20240307',
}

export interface ContentPiece {
  id: string;
  organizationId: string;
  title: string;
  body: string;
  type: ContentType;
  status: ContentStatus;
  platform?: string;
  metadata: ContentMetadata;
  seoData?: SeoData;
  scheduledAt?: Date;
  publishedAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentMetadata {
  wordCount?: number;
  readingTime?: number;
  aiModel: AiModel;
  promptUsed: string;
  tokensUsed: number;
  generationCost: number;
  tags: string[];
  targetAudience?: string;
  contentGoal?: string;
}

export interface SeoData {
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  keywords: string[];
  canonicalUrl?: string;
  schemaMarkup?: Record<string, unknown>;
  readabilityScore?: number;
  seoScore?: number;
}

export interface PromptTemplate {
  id: string;
  organizationId?: string;
  name: string;
  description: string;
  category: ContentType;
  template: string;
  variables: PromptVariable[];
  aiModel: AiModel;
  maxTokens: number;
  temperature: number;
  isPublic: boolean;
  usageCount: number;
  createdAt: Date;
}

export interface PromptVariable {
  name: string;
  description: string;
  type: 'text' | 'number' | 'select' | 'boolean';
  required: boolean;
  defaultValue?: string;
  options?: string[];
}

export interface PromptRecommendation {
  type: 'clarification' | 'enhancement' | 'optimization';
  question?: string;
  suggestion: string;
  reasoning: string;
  exampleOutput?: string;
}

export interface GenerateContentRequest {
  type: ContentType;
  prompt: string;
  platform?: string;
  aiModel?: AiModel;
  options?: ContentGenerationOptions;
}

export interface ContentGenerationOptions {
  wordCount?: number;
  tone?: 'professional' | 'casual' | 'humorous' | 'educational' | 'persuasive';
  targetAudience?: string;
  includeHashtags?: boolean;
  includeSeo?: boolean;
  focusKeyword?: string;
  language?: string;
}
