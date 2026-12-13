const { env, validateEnv } = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const { ROLES } = require('./constants');

const runSeedAdmin = async () => {
  validateEnv();

  if (!env.adminSeed.password || env.adminSeed.password.length < 8) {
    throw new Error('ADMIN_PASSWORD (at least 8 characters) must be set in .env before running seed:admin.');
  }

  await connectDB(env.mongoUri);

  const normalizedEmail = env.adminSeed.email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    console.log(`Admin account already exists for ${normalizedEmail}`);
    process.exit(0);
  }

  await User.create({
    name: env.adminSeed.name,
    email: normalizedEmail,
    password: env.adminSeed.password,
    role: ROLES.ADMIN,
    isActive: true,
  });

  console.log(`Seeded initial admin account: ${normalizedEmail}`);
  process.exit(0);
};

runSeedAdmin().catch((error) => {
  console.error('Failed to seed admin user:', error.message);
  process.exit(1);
});
