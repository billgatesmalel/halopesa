import { env } from '../config/env.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function isTelegramConfigured() {
  return Boolean(
    env.telegramBotToken &&
      env.telegramChatId &&
      !env.telegramBotToken.includes('YOUR_BOT_TOKEN') &&
      !env.telegramChatId.includes('YOUR_CHAT_ID')
  );
}

/**
 * Sends a Telegram Bot notification when a user applies for a loan.
 * Uses HTML parse_mode with safe escaping so special characters in names/IDs never break formatting.
 */
export async function sendLoanTelegramAlert(loanInfo) {
  if (!isTelegramConfigured()) {
    return { sent: false, reason: 'Telegram credentials not configured' };
  }

  const lines = [
    '<b>New Loan Application — Biashara Loans</b>',
    '',
    `<b>Full Name:</b> ${escapeHtml(loanInfo.borrowerName)}`,
    `<b>NIDA / ID:</b> <code>${escapeHtml(loanInfo.nida || 'N/A')}</code>`,
  ];

  const text = lines.join('\n');

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.telegramChatId,
          text,
          parse_mode: 'HTML',
        }),
      }
    );

    const data = await response.json();
    if (!response.ok || !data.ok) {
      console.error('[Telegram] API rejected message:', data);
      return { sent: false, reason: data.description || `HTTP ${response.status}` };
    }

    return { sent: true, messageId: data.result?.message_id };
  } catch (err) {
    console.error('[Telegram] Network error:', err.message);
    return { sent: false, reason: err.message };
  }
}
