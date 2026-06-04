const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const {
  getProjects, getAllProjects, createProject, toggleVisibility, deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// 10 URL submissions per hour per IP
const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Submission limit reached. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const urlValidation = [
  body('url')
    .trim()
    .notEmpty()
    .isURL({ protocols: ['http', 'https'], require_protocol: true }),
];

const validate = (req, res, next) => {
  if (!validationResult(req).isEmpty()) {
    return res.status(400).json({ success: false, message: 'A valid URL is required.' });
  }
  next();
};

// Public
router.get('/', getProjects);

// Admin-protected
router.get('/all',            protect, getAllProjects);
router.post('/',              protect, submitLimiter, urlValidation, validate, createProject);
router.patch('/:id/toggle',  protect, toggleVisibility);
router.delete('/:id',        protect, deleteProject);

module.exports = router;
