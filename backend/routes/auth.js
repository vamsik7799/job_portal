//backend/routes/auth.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  login,
  register,
  googleAuth,
  linkedinAuth,
  getMe,
  logout,
} = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    });
  }
  next();
};

// Login validation
const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
];

// Register validation
const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().isLength({ min: 2 }),
  body('userType').isIn(['jobseeker', 'employer']),
];

// Routes
router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/register', registerValidation, handleValidationErrors, register);
router.post('/google', googleAuth);
router.post('/linkedin', linkedinAuth);
router.get('/me', auth, getMe);
router.post('/logout', auth, logout);

module.exports = router;