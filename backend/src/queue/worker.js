const { Worker } = require('bullmq');
const axios = require('axios');
const connection = require('../config/redis');
const Run = require('../models/Run');
const Question = require('../models/Question');
const Dataset = require('../models/Dataset');

const FASTAPI_URL = process.env.FASTAPI_SERVICE_URL || 'http://localhost:8000';

const evaluationWorker = new Worker('evaluation-queue', async (job) => {
  const { runId } = job.data;
  console.log(`[Worker] Started processing benchmark run job: ${runId}`);

  try {
    // 1. Find the run and update status to running
    const run = await Run.findById(runId);
    if (!run) {
      throw new Error(`Run with ID ${runId} not found in database.`);
    }

    run.status = 'running';
    await run.save();

    // 2. Fetch all questions inside the dataset
    const questions = await Question.find({ datasetId: run.datasetId });
    if (questions.length === 0) {
      throw new Error(`Dataset contains 0 questions. Cannot evaluate.`);
    }

    const totalQuestionsCount = questions.length * run.models.length;
    run.progress = {
      totalQuestions: totalQuestionsCount,
      completedQuestions: 0
    };
    await run.save();

    // 3. Initialize accumulation maps for each model
    const modelStats = {};
    run.models.forEach(model => {
      modelStats[model] = {
        correctCount: 0,
        totalCount: 0,
        totalLatencyMs: 0,
        totalTokens: 0
      };
    });

    // 4. Double loop: Questions -> Models
    for (const question of questions) {
      for (const model of run.models) {
        try {
          // Query FastAPI synchronous evaluation endpoint
          const response = await axios.post(`${FASTAPI_URL}/api/evaluate/single`, {
            modelName: model,
            language: question.language,
            questionText: question.questionText,
            options: question.options,
            correctAnswer: question.correctAnswer
          });

          if (response.data && response.data.success) {
            const resData = response.data;

            // Push individual answer audit trail
            run.details.push({
              questionId: question._id,
              modelName: model,
              rawResponse: resData.rawResponse,
              parsedAnswer: resData.parsedAnswer,
              isCorrect: resData.isCorrect,
              latencyMs: resData.latencyMs,
              tokensUsed: resData.tokensUsed
            });

            // Accumulate stats
            modelStats[model].totalCount += 1;
            modelStats[model].totalLatencyMs += resData.latencyMs;
            modelStats[model].totalTokens += resData.tokensUsed;
            if (resData.isCorrect) {
              modelStats[model].correctCount += 1;
            }
          }
        } catch (innerErr) {
          console.error(`[Worker] Single evaluation request failed for Model: ${model}, QID: ${question._id}`, innerErr.message);
          
          // Log failure audit details
          run.details.push({
            questionId: question._id,
            modelName: model,
            rawResponse: `ERROR: ${innerErr.message}`,
            isCorrect: false,
            latencyMs: 0,
            tokensUsed: 0
          });

          modelStats[model].totalCount += 1;
        }

        // 5. Update database progress incrementally (supports live polling)
        run.progress.completedQuestions += 1;
        await run.save();
      }
    }

    // 6. Loop finished. Compile final accuracy results for each model
    const finalResults = [];
    run.models.forEach(model => {
      const stats = modelStats[model];
      const accuracy = stats.totalCount > 0 
        ? Math.round((stats.correctCount / stats.totalCount) * 100) 
        : 0;
      const averageLatency = stats.totalCount > 0 
        ? Math.round(stats.totalLatencyMs / stats.totalCount) 
        : 0;

      finalResults.push({
        modelName: model,
        accuracy,
        averageLatencyMs: averageLatency,
        totalTokens: stats.totalTokens,
        correctCount: stats.correctCount,
        totalCount: stats.totalCount
      });
    });

    run.results = finalResults;
    run.status = 'completed';
    await run.save();

    console.log(`[Worker] Benchmark run job ${runId} successfully completed!`);
  } catch (error) {
    console.error(`[Worker] Job failure on run ${runId}:`, error.message);
    try {
      await Run.findByIdAndUpdate(runId, {
        status: 'failed',
        errorDetails: error.message
      });
    } catch (dbErr) {
      console.error('[Worker] Failed to write failure status to DB:', dbErr.message);
    }
  }
}, {
  connection
});

evaluationWorker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed with error:`, err.message);
});

module.exports = evaluationWorker;
