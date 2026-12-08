const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { bootstrapAdminIfConfigured } = require('../services/authService');

/**
 * Protected initial Admin provisioning script.
 * Reads ADMIN_BOOTSTRAP_NAME, ADMIN_BOOTSTRAP_EMAIL, and ADMIN_BOOTSTRAP_PASSWORD from backend/.env.
 */
const run = async () => {
  try {
    if (!env.adminBootstrap.email || !env.adminBootstrap.password) {
      console.error(
        'Missing ADMIN_BOOTSTRAP_EMAIL or ADMIN_BOOTSTRAP_PASSWORD in environment variables.'
      );
      process.exit(1);
    }

    await connectDB(env.mongoUri);
    const result = await bootstrapAdminIfConfigured(env.adminBootstrap);

    if (result.created) {
      console.log(`Initial admin account created for ${result.user.email}`);
    } else {
      console.log(`Skipped admin creation: ${result.reason}`);
    }
  } catch (err) {
    console.error(`Admin bootstrap error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

run();
