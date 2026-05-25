const express = require('express');
const router = express.Router();
const { getAnalyticsSummary } = require('../controllers/analyticsController');
const { protect } = require('../middlewares/auth');

// Protect route to ensure secure access to benchmark data
router.get('/', protect, getAnalyticsSummary);

module.exports = router;
