const Dataset = require('../models/Dataset');
const Question = require('../models/Question');

/**
 * @desc    Create a new dataset
 * @route   POST /api/datasets
 * @access  Private (Analyst/Admin)
 */
exports.createDataset = async (req, res) => {
  const { name, description, language, category, difficulty } = req.body;

  try {
    const dataset = await Dataset.create({
      name,
      description,
      language,
      category,
      difficulty: difficulty || 'medium',
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      dataset,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create dataset.',
    });
  }
};

/**
 * @desc    Get all datasets with filtering
 * @route   GET /api/datasets
 * @access  Private
 */
exports.getDatasets = async (req, res) => {
  const { language, category, difficulty } = req.query;
  const filter = {};

  if (language && typeof language === 'string') filter.language = language;
  if (category && typeof category === 'string') filter.category = category;
  if (difficulty && typeof difficulty === 'string') filter.difficulty = difficulty;

  try {
    const datasets = await Dataset.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: datasets.length,
      datasets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve datasets.',
    });
  }
};

/**
 * @desc    Get single dataset details
 * @route   GET /api/datasets/:id
 * @access  Private
 */
exports.getDatasetById = async (req, res) => {
  try {
    const dataset = await Dataset.findById(req.params.id).populate('createdBy', 'name');
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found.',
      });
    }

    res.status(200).json({
      success: true,
      dataset,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve dataset details.',
    });
  }
};

/**
 * @desc    Delete a dataset and all its questions (Cascade Delete)
 * @route   DELETE /api/datasets/:id
 * @access  Private (Analyst/Admin)
 */
exports.deleteDataset = async (req, res) => {
  try {
    const dataset = await Dataset.findById(req.params.id);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found.',
      });
    }

    // Cascade delete: Remove all questions belonging to this dataset
    await Question.deleteMany({ datasetId: req.params.id });

    // Remove the dataset metadata record
    await Dataset.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Dataset and all associated questions deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete dataset.',
    });
  }
};

/**
 * @desc    Get questions for a dataset with pagination
 * @route   GET /api/datasets/:id/questions
 * @access  Private
 */
exports.getDatasetQuestions = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  try {
    const total = await Question.countDocuments({ datasetId: req.params.id });
    const questions = await Question.find({ datasetId: req.params.id })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve questions.',
    });
  }
};

/**
 * @desc    Add a single question manually to a dataset
 * @route   POST /api/datasets/:id/questions
 * @access  Private (Analyst/Admin)
 */
exports.createQuestion = async (req, res) => {
  const { type, questionText, options, correctAnswer, explanation } = req.body;
  const datasetId = req.params.id;

  try {
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found.',
      });
    }

    const question = await Question.create({
      datasetId,
      type,
      questionText,
      options,
      correctAnswer,
      explanation,
      language: dataset.language,
    });

    // Increment question count in parent dataset metadata
    dataset.questionCount += 1;
    await dataset.save();

    res.status(201).json({
      success: true,
      question,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to add question.',
    });
  }
};

/**
 * @desc    Bulk upload questions to a dataset (JSON import or OCR output)
 * @route   POST /api/datasets/:id/questions/bulk
 * @access  Private (Analyst/Admin)
 */
exports.bulkUploadQuestions = async (req, res) => {
  const { questions } = req.body; // Array of question objects
  const datasetId = req.params.id;

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a non-empty array of questions.',
    });
  }

  try {
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found.',
      });
    }

    // Attach datasetId and language details to each question
    const formattedQuestions = questions.map((q) => ({
      ...q,
      datasetId,
      language: dataset.language,
    }));

    // Direct write to DB in one query for optimization
    const insertedDocs = await Question.insertMany(formattedQuestions);

    // Update parent count in a single update operation
    dataset.questionCount += insertedDocs.length;
    await dataset.save();

    res.status(201).json({
      success: true,
      count: insertedDocs.length,
      message: `${insertedDocs.length} questions successfully imported.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Bulk upload failed.',
    });
  }
};

/**
 * @desc    Delete a single question
 * @route   DELETE /api/datasets/:id/questions/:qId
 * @access  Private (Analyst/Admin)
 */
exports.deleteQuestion = async (req, res) => {
  const { id, qId } = req.params;

  try {
    const dataset = await Dataset.findById(id);
    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: 'Dataset not found.',
      });
    }

    const question = await Question.findByIdAndDelete(qId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    // Decrement count in parent metadata schema
    if (dataset.questionCount > 0) {
      dataset.questionCount -= 1;
      await dataset.save();
    }

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete question.',
    });
  }
};
