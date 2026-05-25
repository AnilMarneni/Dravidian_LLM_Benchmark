const mongoose = require('mongoose');

const DatasetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a dataset name'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  language: {
    type: String,
    required: [true, 'Please specify a target language'],
    enum: ['telugu', 'tamil', 'kannada', 'malayalam', 'code-mixed'],
    index: true,
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    enum: ['grammar', 'culture', 'mcq_reasoning', 'general_knowledge', 'understanding'],
    index: true,
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
    index: true,
  },
  questionCount: {
    type: Number,
    default: 0,
  },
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

module.exports = mongoose.model('Dataset', DatasetSchema);
