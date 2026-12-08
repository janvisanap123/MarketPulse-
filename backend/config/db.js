const mongoose = require('mongoose');

/**
 * Connects to MongoDB using Mongoose and logs connection status cleanly.
 */
const connectDB = async (mongoUri) => {
  const uri = mongoUri || process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not configured. Please set it in backend/.env.');
  }

  const connection = await mongoose.connect(uri);
  return connection;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
};
