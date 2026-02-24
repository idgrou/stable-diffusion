import { prisma } from '../db.service';
import { promptEngineService } from '../ai/promptEngine.service';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';
import {
  ContentType,
  ContentStatus,
  AiModel,
  GenerateContentRequest,
  SeoData,
} from '../../../../packages/shared/src/types';

export class ContentService {
  async generateContent(
    organizationId: string,
    userId: string,
    request: GenerateContentRequest
  ) {
    const { type, prompt, platform, aiModel = AiModel.GPT4_TURBO, options = {} } = request;

    const enhancedPrompt = await promptEngineService.enhancePrompt(prompt, type, options);
    const systemPrompt = promptEngineService.getSystemPrompt(type);

    const maxTokens = type === ContentType.ARTICLE ? 6000 : 1000;
    const result = await promptEngineService.complete(enhancedPrompt, aiModel, {
      maxTokens,
      temperature: 0.7,
      systemPrompt,
    });

    let seoData: SeoData | undefined;
    if (options.includeSeo && type === ContentType.ARTICLE) {
      seoData = await this.generateSeoData(result.content, options.focusKeyword);
    }

    const wordCount = result.content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    const title = this.extractTitle(result.content, type);

    const content = await prisma.content.create({
      data: {
        organizationId,
        createdBy: userId,
        title,
        body: result.content,
        type,
        status: ContentStatus.DRAFT,
        platform,
        metadata: {
          wordCount,
          readingTime,
          aiModel: result.model,
          promptUsed: prompt,
          tokensUsed: result.tokensUsed,
          generationCost: result.cost,
          tags: [],
          targetAudience: options.targetAudience,
          contentGoal: options.tone,
        },
        seoData: seoData ? JSON.parse(JSON.stringify(seoData)) : undefined,
      },
    });

    await this.trackUsage(organizationId, result.tokensUsed, result.cost);

    logger.info({ message: 'Content generated', contentId: content.id, type, tokensUsed: result.tokensUsed });
    return content;
  }

  async listContent(
    organizationId: string,
    filters: {
      type?: ContentType;
      status?: ContentStatus;
      page?: number;
      limit?: number;
      search?: string;
    } = {}
  ) {
    const { type, status, page = 1, limit = 20, search } = filters;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      ...(type && { type }),
      ...(status && { status }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' as const } },
          { body: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      prisma.content.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          platform: true,
          metadata: true,
          scheduledAt: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          creator: { select: { id: true, name: true } },
        },
      }),
      prisma.content.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getContent(organizationId: string, contentId: string) {
    const content = await prisma.content.findFirst({
      where: { id: contentId, organizationId },
      include: { creator: { select: { id: true, name: true, email: true } } },
    });

    if (!content) {
      throw new AppError('Content not found', 404, 'NOT_FOUND');
    }
    return content;
  }

  async updateContent(
    organizationId: string,
    contentId: string,
    updates: { title?: string; body?: string; status?: ContentStatus; scheduledAt?: Date }
  ) {
    const existing = await prisma.content.findFirst({ where: { id: contentId, organizationId } });
    if (!existing) {
      throw new AppError('Content not found', 404, 'NOT_FOUND');
    }
    return prisma.content.update({ where: { id: contentId }, data: updates });
  }

  async deleteContent(organizationId: string, contentId: string) {
    const existing = await prisma.content.findFirst({ where: { id: contentId, organizationId } });
    if (!existing) {
      throw new AppError('Content not found', 404, 'NOT_FOUND');
    }
    await prisma.content.delete({ where: { id: contentId } });
  }

  async getPromptRecommendations(prompt: string, contentType: ContentType) {
    return promptEngineService.getRecommendations(prompt, contentType);
  }

  private extractTitle(content: string, type: ContentType): string {
    if (type === ContentType.ARTICLE) {
      const h1Match = content.match(/^#\s+(.+)$/m);
      if (h1Match) return h1Match[1].trim();
    }
    const firstLine = content.split('\n')[0].replace(/^#+\s*/, '').trim();
    return firstLine.slice(0, 150) || 'Untitled Content';
  }

  private async generateSeoData(content: string, focusKeyword?: string): Promise<SeoData> {
    const words = content.split(/\s+/).slice(0, 50).join(' ');
    return {
      metaTitle: content.split('\n')[0].replace(/^#+\s*/, '').slice(0, 60),
      metaDescription: words.slice(0, 160),
      focusKeyword: focusKeyword || '',
      keywords: focusKeyword ? [focusKeyword] : [],
      readabilityScore: 75,
      seoScore: focusKeyword ? 80 : 65,
    };
  }

  private async trackUsage(organizationId: string, tokensUsed: number, cost: number) {
    const month = new Date().toISOString().slice(0, 7);
    await prisma.apiUsage.upsert({
      where: { organizationId_month: { organizationId, month } },
      create: { organizationId, month, tokensUsed, requestCount: 1, cost, updatedAt: new Date() },
      update: {
        tokensUsed: { increment: tokensUsed },
        requestCount: { increment: 1 },
        cost: { increment: cost },
        updatedAt: new Date(),
      },
    });
  }
}

export const contentService = new ContentService();
