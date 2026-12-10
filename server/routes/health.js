import { Router } from 'express';
import { getDb } from '../config/db.js';
import { isTelegramConfigured } from '../services/telegram.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'biashara-loans-api',
    database: getDb() ? 'neondb' : 'memory_fallback',
    telegramConfigured: isTelegramConfigured(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
