const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const parseOrigins = (rawOrigin) => {
  if (!rawOrigin) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return rawOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'test-jwt-secret-key-for-automated-suite-only' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  adminSeed: {
    name: process.env.ADMIN_NAME || 'MarketPulse Admin',
    email: process.env.ADMIN_EMAIL || 'admin@marketpulse.local',
    password: process.env.ADMIN_PASSWORD || '',
  },
};

const validateEnv = () => {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI environment variable is required.');
  }
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new Error('JWT_SECRET environment variable must be at least 16 characters long.');
  }
};

module.exports = { env, validateEnv };
