const dns = require('dns');
const mongoose = require('mongoose');
const { getMongoUri } = require('./env');

let mongodInstance = null;

function isSrvDnsError(err) {
  const msg = String(err?.message || '');
  return (
    msg.includes('querySrv') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('EREFUSED') ||
    msg.includes('ESERVFAIL') ||
    msg.includes('ETIMEOUT')
  );
}

const connectDB = async () => {
  const rawEnvUri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  const allowExplicitMemory = rawEnvUri.trim().toLowerCase() === 'memory' || process.env.NODE_ENV === 'test';

  if (allowExplicitMemory && process.env.NODE_ENV !== 'production') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    const memoryUri = mongodInstance.getUri();
    await mongoose.connect(memoryUri);
    console.log('[Database] Explicitly opted-in in-memory MongoDB connected (test/ephemeral mode).');
    return;
  }

  let uri = getMongoUri();
  if (!uri) {
    console.error('[Database] Critical Error: MONGODB_URI (or MONGO_URI) is missing or contains placeholder credentials.');
    console.error('[Database] Configure a valid MongoDB Atlas connection string in backend/.env (or root .env).');
    process.exit(1);
  }

  // Ensure a default database name is specified for Atlas SRV strings ending at the host
  if (uri.startsWith('mongodb+srv://') && /\.mongodb\.net\/?(\?|$)/.test(uri)) {
    uri = uri.replace(/\.mongodb\.net\/?(\?|$)/, '.mongodb.net/waste_management_db$1');
  }

  const connectOpts = {
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 1,
    retryWrites: true,
  };

  try {
    await mongoose.connect(uri, connectOpts);
  } catch (err) {
    // Handle intermittent Windows / mobile-hotspot IPv6 DNS SRV failures cleanly
    if (uri.startsWith('mongodb+srv://') && isSrvDnsError(err)) {
      console.warn(`[Database] SRV lookup failed with default DNS (${err.message}). Retrying with public DNS (8.8.8.8, 1.1.1.1)...`);
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(uri, connectOpts);
      } catch (retryErr) {
        console.error(`[Database] Critical Error: Failed to connect to MongoDB Atlas: ${retryErr.message}`);
        console.error('[Database] No silent mock/in-memory fallback is allowed. Verify network access, IP allowlist, and credentials.');
        process.exit(1);
      }
    } else {
      console.error(`[Database] Critical Error: Failed to connect to MongoDB Atlas: ${err.message}`);
      console.error('[Database] No silent mock/in-memory fallback is allowed. Verify network access, IP allowlist, and credentials.');
      process.exit(1);
    }
  }

  const host = mongoose.connection.host || 'remote-cluster';
  const dbName = mongoose.connection.name || 'waste_management_db';
  console.log(`[Database] MongoDB connected | Host: ${host} | Database: ${dbName}`);

  mongoose.connection.on('error', (err) => {
    console.error('[Database] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[Database] MongoDB disconnected.');
  });
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
  } catch (err) {
    console.error('[Database] Error disconnecting:', err.message);
  }
};

module.exports = { connectDB, disconnectDB };
