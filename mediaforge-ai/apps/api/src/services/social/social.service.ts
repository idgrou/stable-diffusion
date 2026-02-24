import { prisma } from '../db.service';
import { encrypt, decrypt } from '../../utils/encryption';
import { AppError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';
import { SocialPlatform, AccountStatus } from '../../../../packages/shared/src/types';

export class SocialService {
  async connectAccount(
    organizationId: string,
    platform: SocialPlatform,
    accountData: {
      accountId: string;
      username: string;
      displayName: string;
      profileUrl: string;
      avatarUrl?: string;
      accessToken: string;
      refreshToken?: string;
      tokenExpiresAt?: Date;
      scopes: string[];
      followersCount?: number;
      followingCount?: number;
      postsCount?: number;
      metadata?: Record<string, unknown>;
    }
  ) {
    const encryptedAccessToken = encrypt(accountData.accessToken);
    const encryptedRefreshToken = accountData.refreshToken ? encrypt(accountData.refreshToken) : undefined;

    const account = await prisma.socialAccount.upsert({
      where: {
        organizationId_platform_accountId: {
          organizationId,
          platform,
          accountId: accountData.accountId,
        },
      },
      create: {
        organizationId,
        platform,
        accountId: accountData.accountId,
        username: accountData.username,
        displayName: accountData.displayName,
        profileUrl: accountData.profileUrl,
        avatarUrl: accountData.avatarUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: accountData.tokenExpiresAt,
        scopes: accountData.scopes,
        followersCount: accountData.followersCount || 0,
        followingCount: accountData.followingCount || 0,
        postsCount: accountData.postsCount || 0,
        metadata: accountData.metadata || {},
        status: AccountStatus.ACTIVE,
      },
      update: {
        username: accountData.username,
        displayName: accountData.displayName,
        profileUrl: accountData.profileUrl,
        avatarUrl: accountData.avatarUrl,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: accountData.tokenExpiresAt,
        scopes: accountData.scopes,
        followersCount: accountData.followersCount || 0,
        followingCount: accountData.followingCount || 0,
        postsCount: accountData.postsCount || 0,
        metadata: accountData.metadata || {},
        status: AccountStatus.ACTIVE,
        updatedAt: new Date(),
      },
    });

    logger.info({ message: 'Social account connected', platform, accountId: account.id });
    return account;
  }

  async listAccounts(organizationId: string) {
    const accounts = await prisma.socialAccount.findMany({
      where: { organizationId },
      select: {
        id: true,
        platform: true,
        username: true,
        displayName: true,
        profileUrl: true,
        avatarUrl: true,
        status: true,
        followersCount: true,
        followingCount: true,
        postsCount: true,
        scopes: true,
        tokenExpiresAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return accounts;
  }

  async getAccount(organizationId: string, accountId: string) {
    const account = await prisma.socialAccount.findFirst({
      where: { id: accountId, organizationId },
    });
    if (!account) throw new AppError('Social account not found', 404, 'NOT_FOUND');

    const { accessToken, refreshToken, ...safe } = account;
    return safe;
  }

  async disconnectAccount(organizationId: string, accountId: string) {
    const account = await prisma.socialAccount.findFirst({ where: { id: accountId, organizationId } });
    if (!account) throw new AppError('Social account not found', 404, 'NOT_FOUND');

    await prisma.socialAccount.update({
      where: { id: accountId },
      data: { status: AccountStatus.DISCONNECTED, accessToken: '', refreshToken: null },
    });
  }

  async schedulePost(
    organizationId: string,
    data: {
      contentId: string;
      socialAccountId: string;
      content: string;
      mediaUrls?: string[];
      scheduledAt: Date;
    }
  ) {
    const account = await prisma.socialAccount.findFirst({
      where: { id: data.socialAccountId, organizationId },
    });
    if (!account) throw new AppError('Social account not found', 404, 'NOT_FOUND');

    const post = await prisma.scheduledPost.create({
      data: {
        organizationId,
        contentId: data.contentId,
        socialAccountId: data.socialAccountId,
        platform: account.platform,
        content: data.content,
        mediaUrls: data.mediaUrls || [],
        scheduledAt: data.scheduledAt,
        status: 'PENDING',
      },
    });

    return post;
  }

  async listScheduledPosts(
    organizationId: string,
    filters: { socialAccountId?: string; status?: string; from?: Date; to?: Date } = {}
  ) {
    const where = {
      ...(await this.buildOrgPostsWhere(organizationId)),
      ...(filters.socialAccountId && { socialAccountId: filters.socialAccountId }),
      ...(filters.status && { status: filters.status }),
      ...(filters.from && filters.to && {
        scheduledAt: { gte: filters.from, lte: filters.to },
      }),
    };

    return prisma.scheduledPost.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        socialAccount: {
          select: { id: true, platform: true, username: true, avatarUrl: true },
        },
      },
    });
  }

  async getInboxMessages(
    organizationId: string,
    filters: { platform?: SocialPlatform; isRead?: boolean; sentiment?: string; page?: number; limit?: number } = {}
  ) {
    const { platform, isRead, sentiment, page = 1, limit = 50 } = filters;
    const skip = (page - 1) * limit;

    const accounts = await prisma.socialAccount.findMany({
      where: { organizationId },
      select: { id: true },
    });
    const accountIds = accounts.map(a => a.id);

    const where = {
      socialAccountId: { in: accountIds },
      organizationId,
      ...(platform && { platform }),
      ...(isRead !== undefined && { isRead }),
      ...(sentiment && { sentiment }),
    };

    const [items, total] = await Promise.all([
      prisma.inboxMessage.findMany({
        where,
        orderBy: { receivedAt: 'desc' },
        skip,
        take: limit,
        include: {
          socialAccount: { select: { id: true, platform: true, username: true } },
        },
      }),
      prisma.inboxMessage.count({ where }),
    ]);

    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async markMessageRead(organizationId: string, messageId: string) {
    const message = await prisma.inboxMessage.findFirst({
      where: { id: messageId, organizationId },
    });
    if (!message) throw new AppError('Message not found', 404, 'NOT_FOUND');
    return prisma.inboxMessage.update({ where: { id: messageId }, data: { isRead: true } });
  }

  async getDecryptedToken(accountId: string): Promise<string> {
    const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new AppError('Account not found', 404, 'NOT_FOUND');
    return decrypt(account.accessToken);
  }

  private async buildOrgPostsWhere(organizationId: string) {
    return { organizationId };
  }
}

export const socialService = new SocialService();
