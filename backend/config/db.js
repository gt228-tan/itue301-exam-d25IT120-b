const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Uses MONGO_URI from environment variables.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medislot';
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
