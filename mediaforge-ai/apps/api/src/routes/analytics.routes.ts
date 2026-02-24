import { Router, Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics/analytics.service';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/dashboard', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const period = (req.query.period as 'today' | '7days' | '30days' | '90days') || '30days';
    const metrics = await analyticsService.getDashboardMetrics(req.user!.organizationId, period);
    res.json({ success: true, data: metrics });
  } catch (err) {
    next(err);
  }
});

router.get('/platforms', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const breakdown = await analyticsService.getPlatformBreakdown(req.user!.organizationId);
    res.json({ success: true, data: breakdown });
  } catch (err) {
    next(err);
  }
});

router.get('/timeseries', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const metric = (req.query.metric as 'posts' | 'engagement' | 'followers' | 'reach') || 'posts';
    const days = req.query.days ? parseInt(req.query.days as string) : 30;
    const data = await analyticsService.getTimeSeriesData(req.user!.organizationId, metric, days);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/top-content', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const content = await analyticsService.getTopContent(req.user!.organizationId, limit);
    res.json({ success: true, data: content });
  } catch (err) {
    next(err);
  }
});

router.get('/content-stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getContentStats(req.user!.organizationId);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

router.get('/usage', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const usage = await analyticsService.getUsageStats(req.user!.organizationId);
    res.json({ success: true, data: usage });
  } catch (err) {
    next(err);
  }
});

export { router as analyticsRouter };
