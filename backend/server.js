const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');
const { bootstrapAdminIfConfigured } = require('./services/authService');

const startServer = async () => {
  try {
    if (!env.jwtSecret || env.jwtSecret.trim().length < 16) {
      throw new Error('JWT_SECRET must be set in backend/.env (minimum 16 characters).');
    }

    const connection = await connectDB(env.mongoUri);
    console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);

    const bootstrapResult = await bootstrapAdminIfConfigured(env.adminBootstrap);
    if (bootstrapResult.created) {
      console.log(`Initial admin provisioned: ${bootstrapResult.user.email}`);
    }

    const server = app.listen(env.port, () => {
      console.log(`MarketPulse backend listening on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(`Backend startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
