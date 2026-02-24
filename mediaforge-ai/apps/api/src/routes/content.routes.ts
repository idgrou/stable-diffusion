import { Router, Request, Response, NextFunction } from 'express';
import { contentService } from '../services/content/content.service';
import { authenticate } from '../middleware/auth';
import { contentGenerationLimiter } from '../middleware/rateLimiter';
import { validate, generateContentSchema } from '../utils/validators';
import { ContentType, ContentStatus } from '../../../packages/shared/src/types';

const router = Router();

router.use(authenticate);

router.post('/generate', contentGenerationLimiter, validate(generateContentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await contentService.generateContent(
      req.user!.organizationId,
      req.user!.userId,
      req.body
    );
    res.status(201).json({ success: true, data: content });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, status, page, limit, search } = req.query;
    const result = await contentService.listContent(req.user!.organizationId, {
      type: type as ContentType,
      status: status as ContentStatus,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      search: search as string,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await contentService.getContent(req.user!.organizationId, req.params.id);
    res.json({ success: true, data: content });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await contentService.updateContent(
      req.user!.organizationId,
      req.params.id,
      req.body
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await contentService.deleteContent(req.user!.organizationId, req.params.id);
    res.json({ success: true, message: 'Content deleted' });
  } catch (err) {
    next(err);
  }
});

router.post('/recommendations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, contentType } = req.body;
    if (!prompt || !contentType) {
      return res.status(400).json({ success: false, error: 'prompt and contentType are required' });
    }
    const recommendations = await contentService.getPromptRecommendations(prompt, contentType as ContentType);
    res.json({ success: true, data: recommendations });
  } catch (err) {
    next(err);
  }
});

export { router as contentRouter };
