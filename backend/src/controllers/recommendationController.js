const { RecyclerDirectory } = require('../models');
const { WASTE_CLASSES, BIN_GUIDE, evaluateRecommendation } = require('../services/wasteActionEngine');

// @desc    Evaluate contextual waste-to-action recommendation (single source of truth)
// @route   POST /api/v1/recommendations/evaluate
// @access  Public
exports.getRecommendation = async (req, res, next) => {
  try {
    const { category, condition = 'CLEAN_REUSABLE', quantity = 'HOUSEHOLD_SMALL', wardName } = req.body;

    if (!category) {
      return res.status(400).json({
        success: false,
        error: {
          code: 400,
          message: 'Please provide a waste category to evaluate.',
        },
      });
    }

    const recommendation = evaluateRecommendation(category, condition, quantity);

    // Fetch verified local recyclers strictly from database (no fabricated facilities)
    let localRecyclers = [];
    try {
      const query = { isVerified: true };
      if (wardName) {
        query.wardName = wardName;
      }
      localRecyclers = await RecyclerDirectory.find(query).limit(4);

      if (localRecyclers.length === 0) {
        localRecyclers = await RecyclerDirectory.find({ isVerified: true }).limit(4);
      }
    } catch {
      localRecyclers = [];
    }

    res.status(200).json({
      success: true,
      data: {
        ...recommendation,
        condition,
        quantity,
        localRecyclers,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get colour-coded waste segregation guide and 9-class matrix
// @route   GET /api/v1/recommendations/guide
// @access  Public
exports.getSegregationGuide = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      categories: WASTE_CLASSES,
      bins: BIN_GUIDE,
      rules: WASTE_CLASSES.map((cat) => evaluateRecommendation(cat)),
      note: 'Prototype colour scheme aligned with project proposal §5.5. Final colours should match applicable municipal guidelines.',
    },
  });
};

// @desc    Get directory of verified recyclers from database
// @route   GET /api/v1/recommendations/recyclers
// @access  Public
exports.getRecyclers = async (req, res, next) => {
  try {
    const { material, wardName } = req.query;
    const query = { isVerified: true };

    if (material) {
      query.acceptedMaterials = { $regex: material, $options: 'i' };
    }
    if (wardName) {
      query.wardName = wardName;
    }

    const recyclers = await RecyclerDirectory.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: recyclers.length,
      data: recyclers,
    });
  } catch (err) {
    next(err);
  }
};
