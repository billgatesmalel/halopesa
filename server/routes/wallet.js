import { Router } from 'express';
import balanceHandler from '../../api/balance.js';
import transactionsHandler from '../../api/transactions.js';
import agentsHandler from '../../api/agents.js';

const router = Router();

router.get('/balance', (req, res) => balanceHandler(req, res));
router.get('/transactions', (req, res) => transactionsHandler(req, res));
router.post('/transactions', (req, res) => transactionsHandler(req, res));
router.get('/agents', (req, res) => agentsHandler(req, res));

export default router;
