require('dotenv').config();
const mongoose = require('mongoose');
const connectionParams = require('./src/config/redis');
const { Queue } = require('bullmq');

console.log('--- Database & Redis Connection Sanity Test ---');
console.log('MongoDB URI:', process.env.MONGODB_URI);
console.log('Redis Connection details:', connectionParams);

async function runTest() {
  try {
    // 1. Test Mongo
    console.log('\n[1/3] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected successfully!');
    
    // 2. Test Redis Queue
    console.log('\n[2/3] Connecting to Redis Queue...');
    const queue = new Queue('evaluation-queue', { connection: connectionParams });
    await queue.client;
    console.log('✅ Redis & BullMQ connected successfully!');
    
    // 3. Close connections
    console.log('\n[3/3] Closing connections...');
    await mongoose.disconnect();
    await queue.close();
    console.log('✅ Connections closed. Sanity test PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Connection test FAILED:', err.message);
    process.exit(1);
  }
}

runTest();
