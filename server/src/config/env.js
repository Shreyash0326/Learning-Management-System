import dotenv from 'dotenv';
dotenv.config();

const required = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
if (process.env.NODE_ENV === 'production') {
  for (const key of required) {
    if (!process.env[key] || process.env[key].length < 32) throw new Error(`${key} must be set to at least 32 characters in production`);
  }
}

export const config = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lms',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  accessSecret: process.env.JWT_ACCESS_SECRET || 'development-access-secret-change-before-deploying',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'development-refresh-secret-change-before-deploying',
  accessTtl: process.env.JWT_ACCESS_TTL || '15m',
  refreshTtlDays: Number(process.env.JWT_REFRESH_TTL_DAYS || 7),
  cookieSecure: process.env.NODE_ENV === 'production'
};
