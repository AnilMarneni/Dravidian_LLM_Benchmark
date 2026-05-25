const express = require('express');
const router = express.Router();
const { createRun, getRuns, getRunById, replayRun } = require('../controllers/runController');
const { protect } = require('../middlewares/auth');
const { validateCreateRun } = require('../middlewares/validation');

// Apply JWT verification middleware to all run endpoints
router.use(protect);

router.route('/')
  .post(validateCreateRun, createRun)
  .get(getRuns);

router.route('/:id')
  .get(getRunById);

router.post('/:id/replay', replayRun);

module.exports = router;
