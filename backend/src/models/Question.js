const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    required: [true, 'Question must belong to a dataset'],
    index: true,
  },
  type: {
    type: String,
    enum: ['mcq', 'fill_blanks', 'assertion_reason'],
    default: 'mcq',
  },
  questionText: {
    type: String,
    required: [true, 'Please provide the question text'],
    trim: true,
  },
  options: {
    type: [String],
    validate: {
      validator: function(val) {
        // If type is MCQ, require options (usually 4)
        if (this.type === 'mcq' || this.type === 'assertion_reason') {
          return val && val.length >= 2;
        }
        return true;
      },
      message: 'MCQ and Assertion-Reason questions must have at least 2 options',
    }
  },
  correctAnswer: {
    type: String,
    required: [true, 'Please provide the correct answer key'],
    trim: true,
  },
  explanation: {
    type: String,
    trim: true,
  },
  language: {
    type: String,
    required: [true, 'Please specify the language'],
  }
});

module.exports = mongoose.model('Question', QuestionSchema);
