const { Queue } = require('bullmq');
const connection = require('../config/redis');

// Create standard task queue
const evaluationQueue = new Queue('evaluation-queue', {
  connection
});

/**
 * Enqueues a new model evaluation benchmark run
 * @param {string} runId MongoDB Run ID
 */
const addEvaluationJob = async (runId) => {
  try {
    await evaluationQueue.add('benchmark-run', { runId }, {
      removeOnComplete: true, // Keep Redis clean
      removeOnFail: false,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000 // Retry after 5s, then 10s, etc.
      }
    });
    console.log(`Successfully enqueued benchmark run task: ${runId}`);
  } catch (error) {
    console.error(`Failed to push job for run ${runId} to Redis queue:`, error.message);
    throw error;
  }
};

module.exports = { evaluationQueue, addEvaluationJob };
