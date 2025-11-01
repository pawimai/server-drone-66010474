import { Router } from 'express';
import configsRoutes from './configs.routes.js';
import logsRoutes from './logs.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

router.use(configsRoutes);
router.use(logsRoutes);

export default router;
