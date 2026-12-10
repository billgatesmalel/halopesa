import { Router } from 'express';
import { getDb, ensureSchema } from '../config/db.js';
import { memoryStore, DEFAULT_LOAN_RULES } from '../config/defaults.js';

const router = Router();

// GET /api/rules
router.get('/', async (_req, res) => {
  const sql = getDb();
  if (!sql) {
    return res.json({ source: 'memory_fallback', rules: memoryStore.rules });
  }

  try {
    await ensureSchema();
    const rows = await sql`
      SELECT rules_json FROM loan_rules_config WHERE id = 1 LIMIT 1;
    `;
    const rules = rows.length > 0 ? rows[0].rules_json : DEFAULT_LOAN_RULES;
    return res.json({ source: 'neondb', rules });
  } catch (err) {
    console.error('[Rules] GET error:', err);
    return res.status(500).json({ error: 'Failed to load loan rules.' });
  }
});

// PUT /api/rules
router.put('/', async (req, res) => {
  const rules = req.body;
  if (!rules || !Array.isArray(rules.salaryBrackets)) {
    return res.status(400).json({ error: 'Invalid loan rules payload.' });
  }

  const sql = getDb();
  if (!sql) {
    memoryStore.rules = rules;
    return res.json({ success: true, source: 'memory_fallback', rules });
  }

  try {
    await ensureSchema();
    await sql`
      INSERT INTO loan_rules_config (id, rules_json, updated_at)
      VALUES (1, ${JSON.stringify(rules)}::jsonb, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE
      SET rules_json = EXCLUDED.rules_json, updated_at = CURRENT_TIMESTAMP;
    `;
    return res.json({ success: true, source: 'neondb', rules });
  } catch (err) {
    console.error('[Rules] PUT error:', err);
    return res.status(500).json({ error: 'Failed to save loan rules.' });
  }
});

export default router;
