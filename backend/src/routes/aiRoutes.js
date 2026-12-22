const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { classifyImage, getAIStatus, getEvaluationMetrics } = require('../controllers/aiController');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { getJwtSecret } = require('../config/env');

// Optional auth middleware: extracts user if token provided without rejecting guests
const optionalAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    const token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      req.user = await User.findById(decoded.id);
    } catch {
      // Ignore token errors for optional auth
    }
  }
  next();
};

router.post('/classify', optionalAuth, upload.single('image'), upload.verifySignature, classifyImage);
router.get('/status', getAIStatus);
router.get('/evaluation', getEvaluationMetrics);

module.exports = router;
