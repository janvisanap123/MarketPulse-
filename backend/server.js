const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { initSocket } = require('./services/socketService');

const startServer = async () => {
  validateEnv();
  await connectDB(env.mongoUri);

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(`MarketPulse API server listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Closing MarketPulse server cleanly...`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((err) => {
  console.error('Failed to start MarketPulse server:', err.message);
  process.exit(1);
});
