import { Router, Request, Response, NextFunction } from 'express';
import { agentService } from '../services/agent/agent.service';
import { authenticate } from '../middleware/auth';
import { validate, createAgentSchema } from '../utils/validators';

const router = Router();

router.use(authenticate);

router.post('/', validate(createAgentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agent = await agentService.createAgent(req.user!.organizationId, req.body);
    res.status(201).json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agents = await agentService.listAgents(req.user!.organizationId);
    res.json({ success: true, data: agents });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agent = await agentService.getAgent(req.user!.organizationId, req.params.id);
    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await agentService.updateAgent(req.user!.organizationId, req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/start', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agent = await agentService.toggleAgent(req.user!.organizationId, req.params.id, 'start');
    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/pause', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agent = await agentService.toggleAgent(req.user!.organizationId, req.params.id, 'pause');
    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/stop', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agent = await agentService.toggleAgent(req.user!.organizationId, req.params.id, 'stop');
    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await agentService.deleteAgent(req.user!.organizationId, req.params.id);
    res.json({ success: true, message: 'Agent deleted' });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;
    const logs = await agentService.getExecutionLogs(req.user!.organizationId, req.params.id, {
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

export { router as agentRouter };
