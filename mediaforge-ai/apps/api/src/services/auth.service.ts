import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from './db.service';
import { redis } from './redis.service';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import { AuthTokens, JwtPayload, UserRole } from '../../../packages/shared/src/types';
import { logger } from '../utils/logger';

export class AuthService {
  async register(email: string, password: string, name: string, organizationName: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const orgSlug = organizationName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + uuidv4().slice(0, 8);

    const organization = await prisma.organization.create({
      data: {
        name: organizationName,
        slug: orgSlug,
        settings: {
          defaultTimezone: 'UTC',
          contentApprovalRequired: false,
          autonomousActionsEnabled: false,
          maxMonthlyAiTokens: 50000,
        },
      },
    });

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: UserRole.ORG_ADMIN,
        organizationId: organization.id,
      },
    });

    logger.info({ message: 'User registered', userId: user.id, orgId: organization.id });
    return { user, organization };
  }

  async login(email: string, password: string): Promise<{ tokens: AuthTokens; user: unknown }> {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const tokens = this.generateTokens(user.id, user.organizationId, user.role as UserRole);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        refreshToken: await bcrypt.hash(tokens.refreshToken, 8),
      },
    });

    const { passwordHash, refreshToken, mfaSecret, ...safeUser } = user;
    return { tokens, user: safeUser };
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = jwt.verify(refreshToken, config.jwt.refreshSecret) as JwtPayload;
      const user = await prisma.user.findUnique({ where: { id: payload.userId } });

      if (!user || !user.refreshToken || !user.isActive) {
        throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
      }

      const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
      if (!isValid) {
        throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
      }

      const tokens = this.generateTokens(user.id, user.organizationId, user.role as UserRole);
      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: await bcrypt.hash(tokens.refreshToken, 8) },
      });

      return tokens;
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }
  }

  async logout(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
    await redis.del(`session:${userId}`);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  }

  generateTokens(userId: string, organizationId: string, role: UserRole): AuthTokens {
    const payload = { userId, organizationId, role };
    const accessToken = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn } as jwt.SignOptions);
    const refreshToken = jwt.sign({ userId, organizationId, role }, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn } as jwt.SignOptions);
    return { accessToken, refreshToken, expiresIn: 900 };
  }
}

export const authService = new AuthService();
