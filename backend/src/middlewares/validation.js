/**
 * Request validation middleware schemas and runner
 */

const validateEmail = (email) => {
  const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(String(email).toLowerCase());
};

const validateSignup = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Name must be at least 2 characters long.' });
  }

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }

  if (!password) {
    return res.status(400).json({ success: false, message: 'Please provide your password.' });
  }

  next();
};

const validateCreateDataset = (req, res, next) => {
  const { name, language, category } = req.body;
  const validLanguages = ['telugu', 'tamil', 'kannada', 'malayalam', 'code-mixed'];
  const validCategories = ['grammar', 'culture', 'mcq_reasoning', 'general_knowledge', 'understanding'];

  if (!name || name.trim().length < 3) {
    return res.status(400).json({ success: false, message: 'Dataset name must be at least 3 characters long.' });
  }

  if (!language || !validLanguages.includes(language)) {
    return res.status(400).json({ success: false, message: `Language must be one of: ${validLanguages.join(', ')}` });
  }

  if (!category || !validCategories.includes(category)) {
    return res.status(400).json({ success: false, message: `Category must be one of: ${validCategories.join(', ')}` });
  }

  next();
};

const validateCreateRun = (req, res, next) => {
  const { name, datasetId, models } = req.body;

  if (!name || name.trim().length < 3) {
    return res.status(400).json({ success: false, message: 'Run name must be at least 3 characters long.' });
  }

  if (!datasetId || datasetId.length !== 24) {
    return res.status(400).json({ success: false, message: 'Please provide a valid Mongoose Dataset ID.' });
  }

  if (!models || !Array.isArray(models) || models.length === 0) {
    return res.status(400).json({ success: false, message: 'Please select at least one evaluation model.' });
  }

  next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validateCreateDataset,
  validateCreateRun
};
