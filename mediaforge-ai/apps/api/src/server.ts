import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { config } from './config';
import { logger } from './utils/logger';
import { errorHandler, notFound } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import { authRouter } from './routes/auth.routes';
import { contentRouter } from './routes/content.routes';
import { socialRouter } from './routes/social.routes';
import { agentRouter } from './routes/agent.routes';
import { campaignRouter } from './routes/campaign.routes';
import { analyticsRouter } from './routes/analytics.routes';
import { organizationRouter } from './routes/organization.routes';

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}));

app.use(cors({
  origin: config.cors.origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan(config.env === 'development' ? 'dev' : 'combined', {
  stream: { write: (message) => logger.info(message.trim()) },
}));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    env: config.env,
  });
});

app.use('/api/v1', apiLimiter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/content', contentRouter);
app.use('/api/v1/social', socialRouter);
app.use('/api/v1/agents', agentRouter);
app.use('/api/v1/campaigns', campaignRouter);
app.use('/api/v1/analytics', analyticsRouter);
app.use('/api/v1/organization', organizationRouter);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  logger.info(`MediaForge AI API running on port ${config.port} in ${config.env} mode`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, gracefully shutting down');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason) => {
  logger.error({ message: 'Unhandled rejection', reason });
});

export { app };
