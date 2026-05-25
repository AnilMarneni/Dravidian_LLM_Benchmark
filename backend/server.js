require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = async () => {
  const connect = require('./src/config/db');
  await connect();
};

const app = express();

// Connect to MongoDB Database
connectDB();

// Middlewares
app.use(cors({
  origin: '*', // Allows broad local dev flexibility; refine in production
  credentials: true
}));
app.use(express.json());

// Request logger for development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} request to ${req.url}`);
  next();
});

// Register API Routes
const rateLimiter = require('./src/middlewares/rateLimiter');
app.use('/api', rateLimiter(150, 5 * 60 * 1000)); // 150 requests per 5 mins global limit

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/datasets', require('./src/routes/dataset'));
app.use('/api/runs', require('./src/routes/run'));
app.use('/api/analytics', require('./src/routes/analytics'));

// Start BullMQ Worker listener daemon
require('./src/queue/worker');

// Base route for connectivity check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    service: 'IndicParam Backend Gateway'
  });
});

// Centralized error handler middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error Stack:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Express Server running in ${process.env.NODE_ENV || 'production'} mode on port ${PORT}`);
});
