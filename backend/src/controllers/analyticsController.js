const Run = require('../models/Run');
const Dataset = require('../models/Dataset');

/**
 * @desc    Get consolidated model leaderboard and language metrics
 * @route   GET /api/analytics
 * @access  Private
 */
exports.getAnalyticsSummary = async (req, res) => {
  try {
    // 1. Fetch completed runs and populate dataset details
    const completedRuns = await Run.find({ status: 'completed' })
      .populate('datasetId', 'name language category');

    if (completedRuns.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No completed evaluation runs found to compile statistics.',
        leaderboard: [],
        languageBreakdown: {},
        categoryBreakdown: {}
      });
    }

    const modelStats = {};
    const languageStats = {}; // { telugu: { modelName: { correct, total } } }
    const categoryStats = {}; // { grammar: { modelName: { correct, total } } }

    // 2. Loop through runs and aggregate
    completedRuns.forEach(run => {
      const dataset = run.datasetId;
      if (!dataset) return; // Skip if dataset deleted

      const lang = dataset.language;
      const cat = dataset.category;

      run.results.forEach(resItem => {
        const model = resItem.modelName;

        // Overall statistics
        if (!modelStats[model]) {
          modelStats[model] = {
            modelName: model,
            totalCorrect: 0,
            totalEvaluated: 0,
            totalLatencyMs: 0,
            totalTokens: 0,
            runsCount: 0
          };
        }
        modelStats[model].totalCorrect += resItem.correctCount;
        modelStats[model].totalEvaluated += resItem.totalCount;
        modelStats[model].totalLatencyMs += (resItem.averageLatencyMs * resItem.totalCount);
        modelStats[model].totalTokens += resItem.totalTokens;
        modelStats[model].runsCount += 1;

        // Language breakdown statistics
        if (!languageStats[lang]) languageStats[lang] = {};
        if (!languageStats[lang][model]) {
          languageStats[lang][model] = { correct: 0, total: 0 };
        }
        languageStats[lang][model].correct += resItem.correctCount;
        languageStats[lang][model].total += resItem.totalCount;

        // Category breakdown statistics
        if (!categoryStats[cat]) categoryStats[cat] = {};
        if (!categoryStats[cat][model]) {
          categoryStats[cat][model] = { correct: 0, total: 0 };
        }
        categoryStats[cat][model].correct += resItem.correctCount;
        categoryStats[cat][model].total += resItem.totalCount;
      });
    });

    // 3. Compile overall leaderboard array sorted by accuracy desc
    const leaderboard = Object.values(modelStats).map(model => {
      const accuracy = model.totalEvaluated > 0 
        ? Math.round((model.totalCorrect / model.totalEvaluated) * 100) 
        : 0;
      const averageLatencyMs = model.totalEvaluated > 0
        ? Math.round(model.totalLatencyMs / model.totalEvaluated)
        : 0;

      return {
        modelName: model.modelName,
        accuracy,
        averageLatencyMs,
        totalTokens: model.totalTokens,
        totalEvaluated: model.totalEvaluated,
        runsCompleted: model.runsCount
      };
    }).sort((a, b) => b.accuracy - a.accuracy);

    // 4. Compile language breakdown results
    const languageBreakdown = {};
    Object.keys(languageStats).forEach(lang => {
      languageBreakdown[lang] = Object.keys(languageStats[lang]).map(model => {
        const stats = languageStats[lang][model];
        return {
          modelName: model,
          accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
          totalCount: stats.total
        };
      });
    });

    // 5. Compile category breakdown results
    const categoryBreakdown = {};
    Object.keys(categoryStats).forEach(cat => {
      categoryBreakdown[cat] = Object.keys(categoryStats[cat]).map(model => {
        const stats = categoryStats[cat][model];
        return {
          modelName: model,
          accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
          totalCount: stats.total
        };
      });
    });

    res.status(200).json({
      success: true,
      leaderboard,
      languageBreakdown,
      categoryBreakdown
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to compile analytics statistics.'
    });
  }
};
