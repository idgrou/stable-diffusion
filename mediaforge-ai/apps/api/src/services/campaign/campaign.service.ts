import { prisma } from '../db.service';
import { promptEngineService } from '../ai/promptEngine.service';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';
import { CampaignStatus, CampaignGoalType, AiModel } from '../../../../packages/shared/src/types';

export class CampaignService {
  async createCampaign(
    organizationId: string,
    userId: string,
    data: {
      name: string;
      description?: string;
      goalType: CampaignGoalType;
      targetPlatforms: string[];
      contentTypes: string[];
      budget?: number;
      startDate: string;
      endDate?: string;
      schedule?: Record<string, unknown>;
      isAutomated?: boolean;
      agentIds?: string[];
    }
  ) {
    let aiStrategy: string | undefined;
    try {
      aiStrategy = await this.generateCampaignStrategy(data.name, data.goalType, data.targetPlatforms);
    } catch {
      logger.warn({ message: 'Could not generate AI strategy for campaign', name: data.name });
    }

    const campaign = await prisma.campaign.create({
      data: {
        organizationId,
        createdBy: userId,
        name: data.name,
        description: data.description || '',
        goalType: data.goalType as CampaignGoalType,
        targetPlatforms: data.targetPlatforms as never[],
        contentTypes: data.contentTypes as never[],
        budget: data.budget,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        schedule: data.schedule || {
          frequency: 'WEEKLY',
          postsPerPeriod: 7,
          optimalTimeEnabled: true,
          timezone: 'UTC',
        },
        metrics: {
          totalPosts: 0,
          publishedPosts: 0,
          totalReach: 0,
          totalImpressions: 0,
          totalEngagement: 0,
          totalClicks: 0,
          totalConversions: 0,
          revenue: 0,
          roi: 0,
          lastUpdated: new Date().toISOString(),
        },
        aiStrategy,
        isAutomated: data.isAutomated || false,
        agentIds: data.agentIds || [],
        status: CampaignStatus.DRAFT,
      },
    });

    logger.info({ message: 'Campaign created', campaignId: campaign.id, goalType: data.goalType });
    return campaign;
  }

  async listCampaigns(organizationId: string, filters: { status?: CampaignStatus; page?: number; limit?: number } = {}) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          creator: { select: { id: true, name: true } },
        },
      }),
      prisma.campaign.count({ where }),
    ]);

    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getCampaign(organizationId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: campaignId, organizationId },
      include: { creator: { select: { id: true, name: true, email: true } } },
    });
    if (!campaign) throw new AppError('Campaign not found', 404, 'NOT_FOUND');
    return campaign;
  }

  async updateCampaignStatus(organizationId: string, campaignId: string, status: CampaignStatus) {
    const campaign = await prisma.campaign.findFirst({ where: { id: campaignId, organizationId } });
    if (!campaign) throw new AppError('Campaign not found', 404, 'NOT_FOUND');
    return prisma.campaign.update({ where: { id: campaignId }, data: { status } });
  }

  async deleteCampaign(organizationId: string, campaignId: string) {
    const campaign = await prisma.campaign.findFirst({ where: { id: campaignId, organizationId } });
    if (!campaign) throw new AppError('Campaign not found', 404, 'NOT_FOUND');
    await prisma.campaign.delete({ where: { id: campaignId } });
  }

  private async generateCampaignStrategy(
    name: string,
    goalType: CampaignGoalType,
    platforms: string[]
  ): Promise<string> {
    const prompt = `Create a concise marketing campaign strategy for:
Campaign: ${name}
Goal: ${goalType}
Platforms: ${platforms.join(', ')}

Provide a 3-4 sentence strategy covering: content approach, posting cadence, engagement tactics, and success metrics.`;

    const result = await promptEngineService.complete(prompt, AiModel.GPT35_TURBO, {
      maxTokens: 300,
      temperature: 0.6,
    });

    return result.content;
  }
}

export const campaignService = new CampaignService();
