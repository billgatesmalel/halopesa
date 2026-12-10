import { Router } from 'express';
import { getDb, ensureSchema } from '../config/db.js';
import { memoryStore } from '../config/defaults.js';
import { sendLoanTelegramAlert } from '../services/telegram.js';

const router = Router();

const VALID_STATUSES = new Set(['Pending', 'Approved', 'Disbursed', 'Rejected']);

function mapDbRowToLoan(row) {
  return {
    loanId: row.loan_id,
    borrowerName: row.borrower_name,
    nida: row.nida,
    phone: row.phone,
    age: row.age,
    gender: row.gender,
    maritalStatus: row.marital_status,
    category: row.category,
    location: row.location,
    monthlyRevenue: row.monthly_revenue,
    amount: Number(row.amount),
    durationMonths: row.duration_months,
    totalRepayment: Number(row.total_repayment),
    monthlyInstallment: Number(row.monthly_installment),
    dueDate: row.due_date,
    status: row.status,
    createdAt: row.created_at,
  };
}

// GET /api/loans — Fetch all loan applications
router.get('/', async (_req, res) => {
  const sql = getDb();
  if (!sql) {
    return res.json({ source: 'memory_fallback', loans: memoryStore.loans });
  }

  try {
    await ensureSchema();
    const rows = await sql`
      SELECT * FROM loan_applications
      ORDER BY created_at DESC
      LIMIT 200;
    `;
    return res.json({ source: 'neondb', loans: rows.map(mapDbRowToLoan) });
  } catch (err) {
    console.error('[Loans] GET error:', err);
    return res.status(500).json({ error: 'Failed to load loan applications.' });
  }
});

// POST /api/loans — Create loan application & trigger Telegram notification
router.post('/', async (req, res) => {
  const payload = req.body || {};
  const loanId = payload.loanId || `BL-${Math.floor(100000 + Math.random() * 900000)}`;

  const loanInfo = {
    loanId,
    borrowerName: String(payload.borrowerName || '').trim() || 'HaloPesa Merchant',
    nida: String(payload.nida || '').trim(),
    phone: String(payload.phone || '').trim(),
    age: payload.age ? Number(payload.age) : null,
    gender: payload.gender || null,
    maritalStatus: payload.maritalStatus || null,
    category: payload.category || 'Other Business',
    location: payload.location || '',
    monthlyRevenue: payload.monthlyRevenue || 'Not specified',
    amount: Number(payload.amount) || 0,
    durationMonths: Number(payload.durationMonths) || 1,
    totalRepayment: Number(payload.totalRepayment) || 0,
    monthlyInstallment: Number(payload.monthlyInstallment) || 0,
    dueDate: payload.dueDate || '',
    status: VALID_STATUSES.has(payload.status) ? payload.status : 'Pending',
    createdAt: payload.createdAt || new Date().toISOString(),
  };

  const sql = getDb();
  if (!sql) {
    memoryStore.loans.unshift(loanInfo);
  } else {
    try {
      await ensureSchema();
      await sql`
        INSERT INTO loan_applications (
          loan_id, borrower_name, nida, phone, age, gender, marital_status,
          category, location, monthly_revenue, amount, duration_months,
          total_repayment, monthly_installment, due_date, status
        ) VALUES (
          ${loanInfo.loanId}, ${loanInfo.borrowerName}, ${loanInfo.nida}, ${loanInfo.phone},
          ${loanInfo.age}, ${loanInfo.gender}, ${loanInfo.maritalStatus},
          ${loanInfo.category}, ${loanInfo.location}, ${loanInfo.monthlyRevenue},
          ${loanInfo.amount}, ${loanInfo.durationMonths},
          ${loanInfo.totalRepayment}, ${loanInfo.monthlyInstallment},
          ${loanInfo.dueDate}, ${loanInfo.status}
        )
        ON CONFLICT (loan_id) DO NOTHING;
      `;
    } catch (err) {
      console.error('[Loans] INSERT error:', err);
      return res.status(500).json({ error: 'Failed to save loan application.' });
    }
  }

  const telegram = await sendLoanTelegramAlert(loanInfo);

  return res.status(201).json({
    success: true,
    loan: loanInfo,
    telegram,
  });
});

// PATCH /api/loans/:loanId — Update application status from Admin Panel
router.patch('/:loanId', async (req, res) => {
  const { loanId } = req.params;
  const { status } = req.body || {};

  if (!VALID_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const sql = getDb();
  if (!sql) {
    const idx = memoryStore.loans.findIndex((l) => l.loanId === loanId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Loan application not found.' });
    }
    memoryStore.loans[idx] = { ...memoryStore.loans[idx], status };
    return res.json({ success: true, loan: memoryStore.loans[idx] });
  }

  try {
    await ensureSchema();
    const rows = await sql`
      UPDATE loan_applications
      SET status = ${status}
      WHERE loan_id = ${loanId}
      RETURNING *;
    `;
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Loan application not found.' });
    }
    return res.json({ success: true, loan: mapDbRowToLoan(rows[0]) });
  } catch (err) {
    console.error('[Loans] PATCH error:', err);
    return res.status(500).json({ error: 'Failed to update loan status.' });
  }
});

export default router;
