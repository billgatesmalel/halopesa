import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import adminRouter from './routes/admin.js';
import loansRouter from './routes/loans.js';
import rulesRouter from './routes/rules.js';
import walletRouter from './routes/wallet.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Root ping for Render health checks
app.get('/', (_req, res) => {
  res.json({ service: 'Biashara Loans API', status: 'running' });
});

// Organized API routes
app.use('/api/health', healthRouter);
app.use('/api/admin', adminRouter);
app.use('/api/loans', loansRouter);
app.use('/api/rules', rulesRouter);
app.use('/api', walletRouter);

app.listen(env.port, () => {
  console.log(`[Biashara API] Listening on port ${env.port} (${env.nodeEnv})`);
});
