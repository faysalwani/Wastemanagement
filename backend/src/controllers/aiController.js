const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const { EcoCreditTransaction, User, SystemSetting } = require('../models');
const { WASTE_CLASSES, evaluateRecommendation } = require('../services/wasteActionEngine');

const METRICS_FILE_PATH = path.resolve(__dirname, '../../../ai-service/evaluation/metrics.json');

// @desc    Classify waste image via real Python FastAPI microservice (no fake fallbacks)
// @route   POST /api/v1/ai/classify
// @access  Public (Eco-Credits awarded only to authenticated users on verified ML predictions)
exports.classifyImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 400,
          message: 'Please upload a waste image for classification.',
        },
      });
    }

    const filePath = req.file.path;
    const fileUrl = `/uploads/${req.file.filename}`;
    const aiServiceUrl = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
    const aiServiceApiKey = process.env.AI_SERVICE_API_KEY || '';

    let classificationResult;

    try {
      const form = new FormData();
      form.append('image', fs.createReadStream(filePath), req.file.filename);

      const headers = form.getHeaders();
      if (aiServiceApiKey) {
        headers['X-API-Key'] = aiServiceApiKey;
      }

      const aiResponse = await axios.post(`${aiServiceUrl}/classify`, form, {
        headers,
        timeout: 10000,
      });

      if (aiResponse.data && aiResponse.data.success && aiResponse.data.predictedCategory) {
        classificationResult = aiResponse.data;
      } else {
        throw new Error('Malformed response from AI inference microservice.');
      }
    } catch (aiErr) {
      const status = aiErr.response?.status;
      const upstreamDetail = aiErr.response?.data?.detail;
      return res.status(status && status >= 400 && status < 500 ? status : 503).json({
        success: false,
        error: {
          code: status && status >= 400 && status < 500 ? status : 503,
          message:
            upstreamDetail ||
            'AI classification service is currently unavailable. Please retry once the service is running, or choose the waste category manually.',
          manualFallbackAvailable: true,
        },
      });
    }

    // Attach unified deterministic Waste-to-Action recommendation
    const recommendation = evaluateRecommendation(
      classificationResult.predictedCategory,
      req.body.condition || 'CLEAN_REUSABLE',
      req.body.quantity || 'HOUSEHOLD_SMALL'
    );

    // Award credits strictly for authenticated users on real trained-model high/medium confidence predictions
    let creditAwarded = 0;
    const isLowConfidence = classificationResult.confidenceLevel === 'LOW';
    if (req.user && !isLowConfidence) {
      const idempotencyKey = `SEGREGATE_${req.file.filename}_${req.user.id}`;
      const existingTx = await EcoCreditTransaction.findOne({ idempotencyKey });

      if (!existingTx) {
        const config = await SystemSetting.findOne({ key: 'DEFAULT_REWARD_CONFIG' });
        const rewardPoints =
          config && typeof config.sourceSegregationPoints === 'number'
            ? config.sourceSegregationPoints
            : 10;

        if (rewardPoints > 0) {
          creditAwarded = rewardPoints;
          const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { ecoCredits: creditAwarded } },
            { new: true }
          );
          if (updatedUser) {
            updatedUser.updateTier();
            await updatedUser.save();

            await EcoCreditTransaction.create({
              userId: req.user.id,
              activityType: 'SOURCE_SEGREGATION',
              creditsEarned: creditAwarded,
              amount: creditAwarded,
              referenceType: 'OTHER',
              referenceId: req.file.filename,
              idempotencyKey,
              balanceAfter: updatedUser.ecoCredits,
              description: `Reward for AI waste segregation scan: ${classificationResult.predictedCategory}`,
              metadata: {
                confidence: classificationResult.confidence,
                modelVersion: classificationResult.modelVersion || '1.0.0',
              },
            });
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        imageUrl: fileUrl,
        filename: req.file.filename,
        predictedCategory: classificationResult.predictedCategory,
        confidence: classificationResult.confidence,
        confidenceLevel: classificationResult.confidenceLevel,
        requiresManualReview: isLowConfidence,
        topPredictions: classificationResult.topPredictions,
        modelStatus: classificationResult.modelStatus,
        modelVersion: classificationResult.modelVersion,
        inferenceTimeMs: classificationResult.inferenceTimeMs,
        recommendation,
        ecoCreditsEarned: creditAwarded,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get AI microservice health & supported categories
// @route   GET /api/v1/ai/status
// @access  Public
exports.getAIStatus = async (req, res, next) => {
  try {
    const aiServiceUrl = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
    const aiServiceApiKey = process.env.AI_SERVICE_API_KEY || '';
    let pythonConnected = false;
    let pythonData = null;

    try {
      const headers = {};
      if (aiServiceApiKey) {
        headers['X-API-Key'] = aiServiceApiKey;
      }
      const response = await axios.get(`${aiServiceUrl}/health`, { headers, timeout: 2000 });
      pythonConnected = true;
      pythonData = response.data;
    } catch {
      pythonConnected = false;
    }

    res.status(200).json({
      success: true,
      service: 'AI Waste Classifier & Recommendation Gateway',
      pythonMicroservice: {
        connected: pythonConnected,
        details: pythonData,
      },
      fallbackReady: false,
      manualCategorySelectionAvailable: true,
      categories: WASTE_CLASSES,
      confidenceThresholds: {
        high: '>= 80%',
        medium: '50% - 79%',
        low: '< 50% (manual verification recommended; no auto-credits)',
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get real stored ML model evaluation artifact (no fabricated metrics)
// @route   GET /api/v1/ai/evaluation
// @access  Public (safe summary artifact) / Admin dashboard
exports.getEvaluationMetrics = async (req, res, next) => {
  try {
    const aiServiceUrl = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
    const aiServiceApiKey = process.env.AI_SERVICE_API_KEY || '';

    // 1. Try live AI service /evaluate endpoint
    try {
      const headers = {};
      if (aiServiceApiKey) headers['X-API-Key'] = aiServiceApiKey;
      const response = await axios.get(`${aiServiceUrl}/evaluate`, { headers, timeout: 2500 });
      if (response.data && response.data.metrics) {
        return res.status(200).json({
          success: true,
          source: 'ai-service',
          data: response.data,
        });
      }
    } catch {
      // Try reading the committed real evaluation artifact directly
    }

    // 2. Read real stored evaluation artifact from disk
    if (fs.existsSync(METRICS_FILE_PATH)) {
      const raw = fs.readFileSync(METRICS_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return res.status(200).json({
        success: true,
        source: 'stored-artifact',
        data: parsed,
      });
    }

    return res.status(404).json({
      success: false,
      error: {
        code: 404,
        message: 'No stored ML evaluation metrics artifact found. Run ai-service evaluation to generate metrics.json.',
      },
    });
  } catch (err) {
    next(err);
  }
};
