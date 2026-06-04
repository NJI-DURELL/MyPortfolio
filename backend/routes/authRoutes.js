const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { login, logout, verify } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// 5 login attempts per 15 minutes per IP — brute-force protection
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});

const loginValidation = [
  body('username').trim().notEmpty().escape(),
  body('password').notEmpty().isLength({ min: 6, max: 128 }),
];

const validate = (req, res, next) => {
  if (!validationResult(req).isEmpty()) {
    return res.status(400).json({ success: false, message: 'Invalid input.' });
  }
  next();
};

router.post('/login',  loginLimiter, loginValidation, validate, login);
router.post('/logout', protect, logout);
router.get('/verify',  protect, verify);

module.exports = router;
