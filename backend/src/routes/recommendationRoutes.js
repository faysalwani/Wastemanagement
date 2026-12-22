const express = require('express');
const router = express.Router();
const {
  getRecommendation,
  getSegregationGuide,
  getRecyclers,
} = require('../controllers/recommendationController');

router.post('/evaluate', getRecommendation);
router.get('/guide', getSegregationGuide);
router.get('/recyclers', getRecyclers);

module.exports = router;
