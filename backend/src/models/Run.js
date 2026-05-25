const mongoose = require('mongoose');

const RunSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a benchmark run name'],
    trim: true,
  },
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    required: [true, 'Run must target a specific dataset'],
    index: true,
  },
  models: {
    type: [String],
    required: [true, 'Please select at least one target model for evaluation'],
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending',
    index: true,
  },
  progress: {
    totalQuestions: { type: Number, default: 0 },
    completedQuestions: { type: Number, default: 0 },
  },
  results: [{
    modelName: { type: String },
    accuracy: { type: Number }, // average accuracy (0 to 100)
    averageLatencyMs: { type: Number },
    totalTokens: { type: Number },
    correctCount: { type: Number },
    totalCount: { type: Number },
  }],
  details: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    modelName: { type: String },
    rawResponse: { type: String },
    parsedAnswer: { type: String },
    isCorrect: { type: Boolean },
    latencyMs: { type: Number },
    tokensUsed: { type: Number },
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Run', RunSchema);
