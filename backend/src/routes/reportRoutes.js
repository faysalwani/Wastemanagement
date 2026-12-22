const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  submitReport,
  getReports,
  getMyReports,
  getHotspots,
  checkNearbyReports,
  verifyReport,
} = require('../controllers/reportController');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { getJwtSecret } = require('../config/env');

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());
      req.user = await User.findById(decoded.id);
    } catch {
      // Guest access allowed for anonymized reports
    }
  }
  next();
};

router.post('/', protect, upload.single('photo'), upload.verifySignature, submitReport);
router.get('/my', protect, getMyReports);
router.get('/nearby', checkNearbyReports);
router.get('/hotspots', getHotspots);
router.get('/', optionalAuth, getReports);
router.patch('/:id/verify', protect, authorize('ADMIN'), verifyReport);

module.exports = router;
