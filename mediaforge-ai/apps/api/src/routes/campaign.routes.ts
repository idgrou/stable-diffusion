import { Router, Request, Response, NextFunction } from 'express';
import { campaignService } from '../services/campaign/campaign.service';
import { authenticate } from '../middleware/auth';
import { validate, createCampaignSchema } from '../utils/validators';
import { CampaignStatus } from '../../../packages/shared/src/types';

const router = Router();

router.use(authenticate);

router.post('/', validate(createCampaignSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignService.createCampaign(
      req.user!.organizationId,
      req.user!.userId,
      req.body
    );
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, page, limit } = req.query;
    const result = await campaignService.listCampaigns(req.user!.organizationId, {
      status: status as CampaignStatus,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignService.getCampaign(req.user!.organizationId, req.params.id);
    res.json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const campaign = await campaignService.updateCampaignStatus(
      req.user!.organizationId,
      req.params.id,
      status as CampaignStatus
    );
    res.json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await campaignService.deleteCampaign(req.user!.organizationId, req.params.id);
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (err) {
    next(err);
  }
});

export { router as campaignRouter };
