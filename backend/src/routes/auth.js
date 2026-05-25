const express = require('express');
const router = express.Router();
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middlewares/auth');
const { validateSignup, validateLogin } = require('../middlewares/validation');
const rateLimiter = require('../middlewares/rateLimiter');

// Public auth routes with rate limiting
router.post('/signup', rateLimiter(15, 15 * 60 * 1000), validateSignup, signup);
router.post('/login', rateLimiter(15, 15 * 60 * 1000), validateLogin, login);

// Private authenticated route
router.get('/me', protect, getMe);

module.exports = router;
