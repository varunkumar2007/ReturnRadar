import { Router } from 'express';
import { isGeminiConfigured } from '../config/gemini.js';

const router = Router();

/**
 * Basic health-check endpoint to verify API availability and environment readiness.
 */
router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ReturnRadar API',
    version: '0.1.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    integrations: {
      firebase: 'pending',
      gemini: isGeminiConfigured() ? 'configured' : 'pending',
    },
  });
});

export default router;
