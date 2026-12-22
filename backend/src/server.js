const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

// Load root .env first (single source of truth), then fill any missing keys from backend/.env
const rootEnvPath = path.resolve(__dirname, '../../.env');
const backendEnvPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
}
if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
}
const { validateEnv } = require('./config/env');

const { connectDB } = require('./config/db');
const { initSockets } = require('./sockets/socketHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with permissive CORS for local dev
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});
initSockets(io);

// Essential Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Baseline API rate limiting (skipped in automated test env)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    error: { code: 429, message: 'Too many requests. Please slow down and try again shortly.' },
  },
});
app.use('/api/v1', apiLimiter);

// Serve uploaded static assets
const uploadDir = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
app.use('/uploads', express.static(uploadDir));

// Root API Gateway Welcome & Status
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Clear Waste — Smarter waste. Cleaner communities. Platform Gateway Online',
    version: '1.0.0',
    endpoints: {
      health: '/api/v1/health',
      apiRoot: '/api/v1',
      documentation: '/api-docs',
    },
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173'
  });
});

// System Health Check Endpoint (reflects live database connection state)
app.get('/api/v1/health', (req, res) => {
  const dbReadyState = mongoose.connection.readyState; // 1 = connected
  const dbStatusMap = { 0: 'DISCONNECTED', 1: 'CONNECTED', 2: 'CONNECTING', 3: 'DISCONNECTING' };
  const isHealthy = dbReadyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'HEALTHY' : 'DEGRADED',
    system: 'Clear Waste — Smart Waste Management & Resource Recovery Platform',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatusMap[dbReadyState] || 'UNKNOWN',
      connected: isHealthy,
    },
    aiServiceUrlConfigured: Boolean(process.env.AI_SERVICE_URL),
  });
});

// Root API Welcome
app.get('/api/v1', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Smart Waste Management API Gateway',
    documentation: '/api/v1/docs',
    health: '/api/v1/health'
  });
});

// Swagger OpenAPI 3.0 Interactive Documentation
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swaggerSpec');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mount Feature API Routes
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');
const creditRoutes = require('./routes/creditRoutes');
const iotRoutes = require('./routes/iotRoutes');
const reportRoutes = require('./routes/reportRoutes');
const routeRoutes = require('./routes/routeRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const collectionRequestRoutes = require('./routes/collectionRequestRoutes');
const collectionRunRoutes = require('./routes/collectionRunRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const driverRoutes = require('./routes/driverRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const alertRoutes = require('./routes/alertRoutes');
const compostRoutes = require('./routes/compostRoutes');
const marketplaceRoutes = require('./routes/marketplaceRoutes');
const recyclerRoutes = require('./routes/recyclerRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/exchange', exchangeRoutes);
app.use('/api/v1/credits', creditRoutes);
app.use('/api/v1/analytics', creditRoutes);
app.use('/api/v1/iot/alerts', alertRoutes);
app.use('/api/v1/iot', iotRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/routes', routeRoutes);
app.use('/api/v1/tracking', trackingRoutes);
app.use('/api/v1/super-admin', superAdminRoutes);
app.use('/api/v1/collection-requests', collectionRequestRoutes);
app.use('/api/v1/collection-runs', collectionRunRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/drivers', driverRoutes);
app.use('/api/v1/collection-schedules', scheduleRoutes);
app.use('/api/v1/compost', compostRoutes);
app.use('/api/v1/marketplace', marketplaceRoutes);
app.use('/api/v1/recyclers', recyclerRoutes);
app.use('/api/v1/notifications', notificationRoutes);

// 404 Handler for undefined routes
app.use('*', (req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 404,
      message: `API Route Not Found: ${req.method} ${req.originalUrl}`
    }
  });
});

// Centralized Error Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const { bootstrapSuperAdmin } = require('./utils/bootstrap');

if (require.main === module) {
  const envCheck = validateEnv();
  if (envCheck.warnings.length > 0) {
    envCheck.warnings.forEach((w) => console.warn(`[Config Warning] ${w}`));
  }
  if (!envCheck.ok) {
    envCheck.errors.forEach((e) => console.error(`[Config Error] ${e}`));
    process.exit(1);
  }

  connectDB().then(async () => {
    // Run automated bootstrap for initial Super Admin
    try {
      await bootstrapSuperAdmin();
    } catch (bootErr) {
      console.error('[Server Error] Initial bootstrap error:', bootErr.message);
    }

    server.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`Clear Waste Platform Gateway Online`);
      console.log(`Server Port: http://localhost:${PORT}`);
      console.log(`Health API:  http://localhost:${PORT}/api/v1/health`);
      console.log(`OpenAPI:     http://localhost:${PORT}/api-docs`);
      console.log(`WebSocket:   ws://localhost:${PORT}`);
      console.log(`=======================================================`);
    });
  });
}

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('[System] SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('[System] Process terminated.');
  });
});

module.exports = { app, server };

