import { Router, Request, Response, NextFunction } from 'express';
import { socialService } from '../services/social/social.service';
import { authenticate } from '../middleware/auth';
import { validate, schedulePostSchema } from '../utils/validators';
import { SocialPlatform } from '../../../packages/shared/src/types';

const router = Router();

router.use(authenticate);

router.get('/accounts', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const accounts = await socialService.listAccounts(req.user!.organizationId);
    res.json({ success: true, data: accounts });
  } catch (err) {
    next(err);
  }
});

router.get('/accounts/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const account = await socialService.getAccount(req.user!.organizationId, req.params.id);
    res.json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
});

router.post('/accounts/connect', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const account = await socialService.connectAccount(
      req.user!.organizationId,
      req.body.platform as SocialPlatform,
      req.body
    );
    res.status(201).json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
});

router.delete('/accounts/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await socialService.disconnectAccount(req.user!.organizationId, req.params.id);
    res.json({ success: true, message: 'Account disconnected' });
  } catch (err) {
    next(err);
  }
});

router.post('/posts/schedule', validate(schedulePostSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await socialService.schedulePost(req.user!.organizationId, {
      ...req.body,
      scheduledAt: new Date(req.body.scheduledAt),
    });
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

router.get('/posts/scheduled', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { socialAccountId, status, from, to } = req.query;
    const posts = await socialService.listScheduledPosts(req.user!.organizationId, {
      socialAccountId: socialAccountId as string,
      status: status as string,
      from: from ? new Date(from as string) : undefined,
      to: to ? new Date(to as string) : undefined,
    });
    res.json({ success: true, data: posts });
  } catch (err) {
    next(err);
  }
});

router.get('/inbox', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { platform, isRead, sentiment, page, limit } = req.query;
    const result = await socialService.getInboxMessages(req.user!.organizationId, {
      platform: platform as SocialPlatform,
      isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
      sentiment: sentiment as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.patch('/inbox/:id/read', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await socialService.markMessageRead(req.user!.organizationId, req.params.id);
    res.json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
});

export { router as socialRouter };
