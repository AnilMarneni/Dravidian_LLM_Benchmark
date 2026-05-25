const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Auto-recover stale runs on server start/cold boot
    const Run = require('../models/Run');
    const staleResult = await Run.updateMany(
      { status: { $in: ['running', 'pending'] } },
      { $set: { status: 'failed', errorDetails: 'Stale run: Server restarted or terminated mid-execution.' } }
    );
    if (staleResult.modifiedCount > 0) {
      console.log(`[DB Cleanup] Reset ${staleResult.modifiedCount} stale active runs to failed state.`);
    }
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
