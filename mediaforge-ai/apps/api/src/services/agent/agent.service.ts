import { prisma } from '../db.service';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';
import { AgentStatus, AgentType } from '../../../../packages/shared/src/types';
import { contentQueue } from '../../queues/content.queue';
import { agentQueue } from '../../queues/agent.queue';

export class AgentService {
  async createAgent(
    organizationId: string,
    data: {
      type: AgentType;
      name: string;
      description?: string;
      configuration: Record<string, unknown>;
      schedule?: Record<string, unknown>;
      goals?: unknown[];
    }
  ) {
    const agent = await prisma.agent.create({
      data: {
        organizationId,
        type: data.type,
        name: data.name,
        description: data.description || '',
        status: AgentStatus.INITIALIZING,
        configuration: data.configuration,
        schedule: data.schedule || { cronExpression: '0 */2 * * *', timezone: 'UTC', isActive: true },
        goals: data.goals || [],
        metrics: {
          totalRuns: 0,
          successfulRuns: 0,
          failedRuns: 0,
          contentGenerated: 0,
          postsPublished: 0,
          engagementDriven: 0,
          revenueGenerated: 0,
          lastUpdated: new Date().toISOString(),
        },
      },
    });

    await agentQueue.add('initialize-agent', {
      agentId: agent.id,
      organizationId,
      type: agent.type,
      configuration: agent.configuration,
    }, { delay: 1000 });

    logger.info({ message: 'Agent created', agentId: agent.id, type: agent.type });
    return agent;
  }

  async listAgents(organizationId: string) {
    return prisma.agent.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAgent(organizationId: string, agentId: string) {
    const agent = await prisma.agent.findFirst({ where: { id: agentId, organizationId } });
    if (!agent) throw new AppError('Agent not found', 404, 'NOT_FOUND');
    return agent;
  }

  async updateAgent(
    organizationId: string,
    agentId: string,
    updates: { name?: string; description?: string; configuration?: Record<string, unknown>; schedule?: Record<string, unknown>; goals?: unknown[] }
  ) {
    const existing = await prisma.agent.findFirst({ where: { id: agentId, organizationId } });
    if (!existing) throw new AppError('Agent not found', 404, 'NOT_FOUND');

    return prisma.agent.update({ where: { id: agentId }, data: updates });
  }

  async toggleAgent(organizationId: string, agentId: string, action: 'start' | 'pause' | 'stop') {
    const agent = await prisma.agent.findFirst({ where: { id: agentId, organizationId } });
    if (!agent) throw new AppError('Agent not found', 404, 'NOT_FOUND');

    const statusMap = {
      start: AgentStatus.ACTIVE,
      pause: AgentStatus.PAUSED,
      stop: AgentStatus.STOPPED,
    };

    const updated = await prisma.agent.update({
      where: { id: agentId },
      data: { status: statusMap[action] },
    });

    if (action === 'start') {
      await agentQueue.add('execute-agent', {
        agentId,
        organizationId,
        type: agent.type,
        configuration: agent.configuration,
      });
    }

    return updated;
  }

  async deleteAgent(organizationId: string, agentId: string) {
    const agent = await prisma.agent.findFirst({ where: { id: agentId, organizationId } });
    if (!agent) throw new AppError('Agent not found', 404, 'NOT_FOUND');

    await prisma.agentExecutionLog.deleteMany({ where: { agentId } });
    await prisma.agent.delete({ where: { id: agentId } });
  }

  async getExecutionLogs(
    organizationId: string,
    agentId: string,
    options: { page?: number; limit?: number } = {}
  ) {
    const { page = 1, limit = 50 } = options;
    const skip = (page - 1) * limit;

    const agent = await prisma.agent.findFirst({ where: { id: agentId, organizationId } });
    if (!agent) throw new AppError('Agent not found', 404, 'NOT_FOUND');

    const [items, total] = await Promise.all([
      prisma.agentExecutionLog.findMany({
        where: { agentId },
        orderBy: { executedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.agentExecutionLog.count({ where: { agentId } }),
    ]);

    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async logExecution(
    agentId: string,
    organizationId: string,
    action: string,
    status: 'SUCCESS' | 'FAILURE' | 'SKIPPED',
    details: Record<string, unknown> = {},
    options: { errorMessage?: string; confidenceScore?: number; wasAutonomous?: boolean } = {}
  ) {
    await prisma.agentExecutionLog.create({
      data: {
        agentId,
        organizationId,
        action,
        status,
        details,
        errorMessage: options.errorMessage,
        confidenceScore: options.confidenceScore || 1.0,
        wasAutonomous: options.wasAutonomous !== false,
      },
    });

    const metricsUpdate = status === 'SUCCESS'
      ? { successfulRuns: { increment: 1 }, totalRuns: { increment: 1 } }
      : { failedRuns: { increment: 1 }, totalRuns: { increment: 1 } };

    await prisma.agent.update({
      where: { id: agentId },
      data: { lastRunAt: new Date(), ...metricsUpdate },
    });
  }
}

export const agentService = new AgentService();
