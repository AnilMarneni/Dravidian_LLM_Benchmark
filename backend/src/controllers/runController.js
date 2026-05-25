const Run = require('../models/Run');
const Dataset = require('../models/Dataset');
const { addEvaluationJob } = require('../queue/evaluationQueue');

/**
 * @desc    Trigger a new benchmark run
 * @route   POST /api/runs
 * @access  Private (Analyst/Admin)
 */
exports.createRun = async (req, res) => {
  const { name, datasetId, models } = req.body;

  if (!name || !datasetId || !models || !Array.isArray(models) || models.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, datasetId, and a non-empty array of target models.',
    });
  }

  try {
    // Verify target dataset exists
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Target evaluation dataset not found.',
      });
    }

    if (dataset.questionCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'The selected dataset contains 0 questions. Add questions before running benchmarks.',
      });
    }

    // Initialize run in DB
    const run = await Run.create({
      name,
      datasetId,
      models,
      createdBy: req.user.id,
      status: 'pending',
    });

    // Enqueue task in Redis BullMQ
    await addEvaluationJob(run._id);

    res.status(201).json({
      success: true,
      message: 'Benchmark evaluation run triggered and enqueued successfully.',
      run,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to trigger benchmark run.',
    });
  }
};

/**
 * @desc    Get all benchmark runs
 * @route   GET /api/runs
 * @access  Private
 */
exports.getRuns = async (req, res) => {
  try {
    const runs = await Run.find()
      .populate('datasetId', 'name language category')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: runs.length,
      runs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve benchmark runs.',
    });
  }
};

/**
 * @desc    Get details & live progress of a benchmark run
 * @route   GET /api/runs/:id
 * @access  Private
 */
exports.getRunById = async (req, res) => {
  try {
    const run = await Run.findById(req.params.id)
      .populate('datasetId', 'name language category')
      .populate('createdBy', 'name');

    if (!run) {
      return res.status(404).json({
        success: false,
        message: 'Benchmark run not found.',
      });
    }

    res.status(200).json({
      success: true,
      run,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve run details.',
    });
  }
};

/**
 * @desc    Replay/Re-run a historical benchmark run
 * @route   POST /api/runs/:id/replay
 * @access  Private (Analyst/Admin)
 */
exports.replayRun = async (req, res) => {
  try {
    const oldRun = await Run.findById(req.params.id);
    if (!oldRun) {
      return res.status(404).json({
        success: false,
        message: 'Historical run for replay not found.',
      });
    }

    // Clone configuration into a new Run instance
    const newRun = await Run.create({
      name: `${oldRun.name} (Replay)`,
      datasetId: oldRun.datasetId,
      models: oldRun.models,
      createdBy: req.user.id,
      status: 'pending',
    });

    // Enqueue
    await addEvaluationJob(newRun._id);

    res.status(201).json({
      success: true,
      message: 'Benchmark replay successfully enqueued.',
      run: newRun,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to replay benchmark run.',
    });
  }
};
