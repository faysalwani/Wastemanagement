const request = require('supertest');
const mongoose = require('mongoose');
const axios = require('axios');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app } = require('../src/server');
const { User, EcoCreditTransaction } = require('../src/models');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  await User.init();
  await EcoCreditTransaction.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  jest.restoreAllMocks();
  await User.deleteMany({});
  await EcoCreditTransaction.deleteMany({});
});

const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

describe('AI Classification & Evaluation Pipeline (No Fake Fallbacks)', () => {
  it('GET /api/v1/ai/status should return 200 OK and list 9 standard classes with fallbackReady=false', async () => {
    const res = await request(app).get('/api/v1/ai/status');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.categories.length).toBe(9);
    expect(res.body.fallbackReady).toBe(false);
    expect(res.body.manualCategorySelectionAvailable).toBe(true);
  });

  it('POST /api/v1/ai/classify should reject requests without an image (400)', async () => {
    const res = await request(app).post('/api/v1/ai/classify');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/ai/classify should return 503 when AI service is unavailable (never returns fake predictions)', async () => {
    jest.spyOn(axios, 'post').mockRejectedValueOnce(new Error('ECONNREFUSED'));

    const res = await request(app)
      .post('/api/v1/ai/classify')
      .attach('image', SAMPLE_PNG, 'plastic_bottle.png');

    expect(res.statusCode).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.manualFallbackAvailable).toBe(true);
  });

  it('POST /api/v1/ai/classify should attach Waste-to-Action recommendation and award credits on verified AI prediction', async () => {
    jest.spyOn(axios, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        predictedCategory: 'Organic/Food Waste',
        confidence: 92.4,
        confidenceLevel: 'HIGH',
        topPredictions: [
          { category: 'Organic/Food Waste', probability: 92.4 },
          { category: 'Paper/Cardboard', probability: 4.1 },
          { category: 'Residual Waste', probability: 3.5 },
        ],
        modelStatus: 'Trained MobileNetV3-Small (Active)',
        modelVersion: '1.0.0',
        inferenceTimeMs: 42.1,
      },
    });

    const citizen = await User.create({
      name: 'Eco Citizen',
      email: 'citizen_ai@test.local',
      password: 'Password123',
      ecoCredits: 0,
    });
    const token = citizen.generateAuthToken();

    const res = await request(app)
      .post('/api/v1/ai/classify')
      .set('Authorization', `Bearer ${token}`)
      .attach('image', SAMPLE_PNG, 'apple_peel.png');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.predictedCategory).toBe('Organic/Food Waste');
    expect(res.body.data.recommendation.binColor).toBe('GREEN');
    expect(res.body.data.ecoCreditsEarned).toBe(10);

    const updatedCitizen = await User.findById(citizen._id);
    expect(updatedCitizen.ecoCredits).toBe(10);

    const tx = await EcoCreditTransaction.findOne({ userId: citizen._id });
    expect(tx).not.toBeNull();
    expect(tx.activityType).toBe('SOURCE_SEGREGATION');
  });

  it('POST /api/v1/ai/classify should NOT award credits on LOW confidence predictions', async () => {
    jest.spyOn(axios, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        predictedCategory: 'Plastic',
        confidence: 38.2,
        confidenceLevel: 'LOW',
        topPredictions: [{ category: 'Plastic', probability: 38.2 }],
        modelStatus: 'Trained MobileNetV3-Small (Active)',
        modelVersion: '1.0.0',
        inferenceTimeMs: 39.0,
      },
    });

    const citizen = await User.create({
      name: 'Eco Citizen Low',
      email: 'citizen_low@test.local',
      password: 'Password123',
      ecoCredits: 0,
    });
    const token = citizen.generateAuthToken();

    const res = await request(app)
      .post('/api/v1/ai/classify')
      .set('Authorization', `Bearer ${token}`)
      .attach('image', SAMPLE_PNG, 'blurry.png');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.requiresManualReview).toBe(true);
    expect(res.body.data.ecoCreditsEarned).toBe(0);
  });

  it('GET /api/v1/ai/evaluation should return real stored evaluation artifact', async () => {
    jest.spyOn(axios, 'get').mockRejectedValueOnce(new Error('ECONNREFUSED'));
    const res = await request(app).get('/api/v1/ai/evaluation');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.testSampleSize).toBe(1364);
    expect(res.body.data.confusionMatrix.length).toBe(9);
  });
});
