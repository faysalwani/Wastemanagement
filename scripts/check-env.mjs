#!/usr/bin/env node
/**
 * Safe Environment Doctor (Never prints secret values!)
 * Checks root .env, backend/.env, frontend/.env, and required AI artifacts.
 *
 * Usage: npm run env:check
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf-8');
  const vars = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    vars[key] = val;
  }
  return vars;
}

const PLACEHOLDER_RE = /(REPLACE_WITH|<username>|<password>|YOUR_|your_email|your_16_character|your_google_app_password|example\.com|OPTIONAL_)/i;

function classify(val) {
  if (val === undefined || val === '') return 'MISSING';
  if (PLACEHOLDER_RE.test(val)) return 'PLACEHOLDER';
  return 'SET';
}

const rootEnv = parseEnvFile(path.join(rootDir, '.env'));
const backendEnv = parseEnvFile(path.join(rootDir, 'backend', '.env'));
const frontendEnv = parseEnvFile(path.join(rootDir, 'frontend', '.env'));

// Root .env takes precedence over backend/.env (matching backend/src/server.js)
const mergedBackend = { ...(backendEnv || {}), ...(rootEnv || {}) };

const hashVal = (v) => (v ? crypto.createHash('sha256').update(v).digest('hex').slice(0, 8) : '');
const driftWarnings = [];
if (rootEnv && backendEnv) {
  for (const key of ['MONGODB_URI', 'JWT_SECRET', 'SUPERADMIN_EMAIL']) {
    if (rootEnv[key] && backendEnv[key] && hashVal(rootEnv[key]) !== hashVal(backendEnv[key])) {
      driftWarnings.push(`${key} differs between root .env and backend/.env (root .env wins).`);
    }
  }
}

console.log('=== Clear Waste Environment Doctor (values redacted) ===');
console.log(`Root .env:     ${rootEnv ? 'FOUND' : 'MISSING'}`);
console.log(`Backend .env:  ${backendEnv ? 'FOUND' : 'MISSING'}`);
console.log(`Frontend .env: ${frontendEnv ? 'FOUND' : 'OPTIONAL (proxy default)'}`);
console.log('');

const requiredBackend = [
  { key: 'MONGODB_URI', alt: 'MONGO_URI', desc: 'MongoDB Atlas connection string' },
  { key: 'JWT_SECRET', desc: 'Random 32+ char signing secret' },
  { key: 'SUPERADMIN_EMAIL', alt: 'SUPER_ADMIN_EMAIL', desc: 'Primary env-driven Super Admin email' },
];

const optionalBackend = [
  { key: 'ADMIN_EMAILS', desc: 'Comma-separated optional Admin allowlist' },
  { key: 'AI_SERVICE_URL', desc: 'AI inference URL (default http://127.0.0.1:8000)' },
  { key: 'AI_SERVICE_API_KEY', desc: 'Optional shared key for private AI service' },
  { key: 'CLIENT_URL', desc: 'Allowed frontend CORS origin' },
  { key: 'SMTP_HOST', desc: 'SMTP host for real OTP emails' },
  { key: 'SMTP_USER', desc: 'SMTP account email' },
  { key: 'SMTP_PASS', desc: 'SMTP app password' },
  { key: 'MAX_FILE_SIZE_MB', desc: 'Max image upload size in MB (default 5)' },
];

let missingRequired = 0;

console.log('--- Required Backend Variables ---');
for (const item of requiredBackend) {
  const val = mergedBackend[item.key] || (item.alt ? mergedBackend[item.alt] : undefined);
  const status = classify(val);
  if (status !== 'SET') missingRequired += 1;
  const label = item.alt ? `${item.key} (or ${item.alt})` : item.key;
  console.log(`  [${status.padEnd(11)}] ${label} — ${item.desc}`);
}

console.log('');
console.log('--- Optional / Integration Variables ---');
for (const item of optionalBackend) {
  const status = classify(mergedBackend[item.key]);
  console.log(`  [${status.padEnd(11)}] ${item.key} — ${item.desc}`);
}

console.log('');
console.log('--- Frontend Variables (optional locally via Vite proxy) ---');
console.log(`  [${classify(frontendEnv?.VITE_API_URL).padEnd(11)}] VITE_API_URL — Set only when frontend is hosted on a separate origin`);

console.log('');
console.log('--- Local AI Model & Evaluation Artifacts ---');
const modelPath = path.join(rootDir, 'ai-service', 'models', 'waste_model.pt');
const metricsPath = path.join(rootDir, 'ai-service', 'evaluation', 'metrics.json');
console.log(`  [${fs.existsSync(modelPath) ? 'FOUND      ' : 'MISSING    '}] ai-service/models/waste_model.pt`);
console.log(`  [${fs.existsSync(metricsPath) ? 'FOUND      ' : 'MISSING    '}] ai-service/evaluation/metrics.json`);

if (driftWarnings.length > 0) {
  console.log('');
  console.log('--- Drift Warnings (values redacted) ---');
  driftWarnings.forEach((w) => console.log(`  [DRIFT      ] ${w}`));
}

console.log('');
if (missingRequired > 0) {
  console.log(`Result: ${missingRequired} required variable(s) need real values in .env / backend/.env.`);
  process.exit(1);
} else {
  console.log('Result: All required environment variables are set.');
}
