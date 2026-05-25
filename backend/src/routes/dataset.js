const express = require('express');
const router = express.Router();
const {
  createDataset,
  getDatasets,
  getDatasetById,
  deleteDataset,
  getDatasetQuestions,
  createQuestion,
  bulkUploadQuestions,
  deleteQuestion,
} = require('../controllers/datasetController');
const { protect } = require('../middlewares/auth');
const { validateCreateDataset } = require('../middlewares/validation');

// Apply protection to all dataset endpoints for general security
router.use(protect);

// Dataset Metadata CRUD Endpoints
router.route('/')
  .get(getDatasets)
  .post(validateCreateDataset, createDataset);

router.route('/:id')
  .get(getDatasetById)
  .delete(deleteDataset);

// Dataset Questions sub-resource endpoints
router.route('/:id/questions')
  .get(getDatasetQuestions)
  .post(createQuestion);

router.post('/:id/questions/bulk', bulkUploadQuestions);

router.delete('/:id/questions/:qId', deleteQuestion);

module.exports = router;
