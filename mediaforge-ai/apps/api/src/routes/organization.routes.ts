import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../services/db.service';
import { authenticate, requireOrgAdmin } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const org = await prisma.organization.findUnique({ where: { id: req.user!.organizationId } });
    if (!org) throw new AppError('Organization not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: org });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireOrgAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, logoUrl, settings } = req.body;
    const org = await prisma.organization.update({
      where: { id: req.user!.organizationId },
      data: {
        ...(name && { name }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(settings && { settings }),
      },
    });
    res.json({ success: true, data: org });
  } catch (err) {
    next(err);
  }
});

router.get('/members', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const members = await prisma.user.findMany({
      where: { organizationId: req.user!.organizationId, isActive: true },
      select: {
        id: true, name: true, email: true, role: true,
        avatarUrl: true, lastLoginAt: true, createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ success: true, data: members });
  } catch (err) {
    next(err);
  }
});

router.patch('/members/:userId/role', requireOrgAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role } = req.body;
    const member = await prisma.user.findFirst({
      where: { id: req.params.userId, organizationId: req.user!.organizationId },
    });
    if (!member) throw new AppError('Member not found', 404, 'NOT_FOUND');

    const updated = await prisma.user.update({
      where: { id: req.params.userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/members/:userId', requireOrgAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.params.userId === req.user!.userId) {
      throw new AppError('Cannot remove yourself', 400, 'CANNOT_REMOVE_SELF');
    }
    const member = await prisma.user.findFirst({
      where: { id: req.params.userId, organizationId: req.user!.organizationId },
    });
    if (!member) throw new AppError('Member not found', 404, 'NOT_FOUND');

    await prisma.user.update({ where: { id: req.params.userId }, data: { isActive: false } });
    res.json({ success: true, message: 'Member removed' });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', requireOrgAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where: { organizationId: req.user!.organizationId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
      prisma.auditLog.count({ where: { organizationId: req.user!.organizationId } }),
    ]);

    res.json({ success: true, data: { logs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
  } catch (err) {
    next(err);
  }
});

export { router as organizationRouter };
