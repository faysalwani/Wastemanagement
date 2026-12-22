const request = require('supertest');
const { app } = require('../src/server');
const { disconnectDB } = require('../src/config/db');

describe('System Health & Scaffolding Test', () => {
  afterAll(async () => {
    await disconnectDB();
  });

  it('GET /api/v1/health should honestly report 503 DEGRADED when database is disconnected', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.statusCode).toEqual(503);
    expect(res.body.success).toBe(false);
    expect(res.body.status).toBe('DEGRADED');
    expect(res.body.database.connected).toBe(false);
    expect(res.body.system).toContain('Clear Waste');
  });

  it('GET / should return 200 OK with gateway status', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('Clear Waste');
  });

  it('GET /api/v1 should return API Gateway welcome and docs paths', async () => {
    const res = await request(app).get('/api/v1');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('Smart Waste Management API Gateway');
  });

  it('GET /api/v1/non-existent-route should return 404 Route Not Found', async () => {
    const res = await request(app).get('/api/v1/non-existent-route');
    expect(res.statusCode).toEqual(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(404);
  });
});
