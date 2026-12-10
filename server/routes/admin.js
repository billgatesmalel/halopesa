import { Router } from 'express';
import { env } from '../config/env.js';

const router = Router();

router.post('/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};

  const emailMatches =
    email.trim().toLowerCase() === env.adminEmail.trim().toLowerCase();
  const passwordMatches = password === env.adminPassword;

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  return res.json({
    authenticated: true,
    email: env.adminEmail,
  });
});

export default router;
