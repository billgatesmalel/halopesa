import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  adminEmail: process.env.ADMIN_EMAIL || process.env.VITE_ADMIN_EMAIL || 'admin@biasharaloans.co.tz',
  adminPassword: process.env.ADMIN_PASSWORD || process.env.VITE_ADMIN_PASSWORD || 'BiasharaAdmin2026!',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID || '',
};
