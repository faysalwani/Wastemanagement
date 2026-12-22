const crypto = require('crypto');

// Ephemeral per-process secret used ONLY when NODE_ENV === 'test' and JWT_SECRET is unset
const TEST_EPHEMERAL_SECRET = crypto.randomBytes(48).toString('hex');

const WEAK_PLACEHOLDER_PATTERNS = [
  'REPLACE_WITH_',
  'your_secret',
  'changeme',
  'super_secret_jwt_key_srinagar_smart_waste_2026_msc_ai',
];

function isWeakOrPlaceholder(val) {
  if (!val || typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (trimmed.length < 24) return true;
  return WEAK_PLACEHOLDER_PATTERNS.some((p) => trimmed.includes(p));
}

function getJwtSecret() {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.trim().length > 0) {
    if (process.env.NODE_ENV === 'production' && isWeakOrPlaceholder(configured)) {
      throw new Error(
        '[Config Error] JWT_SECRET is too weak or uses a placeholder value. Set a strong random secret (min 32 chars) in production.'
      );
    }
    return configured.trim();
  }

  if (process.env.NODE_ENV === 'test') {
    return TEST_EPHEMERAL_SECRET;
  }

  throw new Error(
    '[Config Error] JWT_SECRET environment variable is required. Copy .env.example to .env and set a strong random JWT_SECRET.'
  );
}

function getMongoUri() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('YOUR_MONGODB')) {
    return '';
  }
  return uri.trim();
}

/**
 * Env-driven Super Admin email (supports SUPERADMIN_EMAIL and legacy alias SUPER_ADMIN_EMAIL)
 */
function getSuperAdminEmail() {
  const raw = (process.env.SUPERADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  if (!raw || raw.includes('example.com')) return '';
  return raw;
}

/**
 * Env-driven Admin allowlist (comma-separated ADMIN_EMAILS)
 */
function getAdminEmails() {
  const raw = (process.env.ADMIN_EMAILS || '').trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && !e.includes('example.com'));
}

/**
 * Centralized single source of truth for effective RBAC role resolution.
 * Matches normalized email against SUPERADMIN_EMAIL / ADMIN_EMAILS before falling back to DB role.
 */
function resolveEffectiveRole(email, dbRole = 'CITIZEN') {
  const normalized = (email || '').trim().toLowerCase();
  if (normalized) {
    const superAdminEmail = getSuperAdminEmail();
    if (superAdminEmail && normalized === superAdminEmail) {
      return 'SUPER_ADMIN';
    }
    const adminEmails = getAdminEmails();
    if (adminEmails.includes(normalized) && dbRole !== 'SUPER_ADMIN') {
      return 'ADMIN';
    }
  }
  return dbRole || 'CITIZEN';
}

function validateEnv() {
  const env = process.env.NODE_ENV || 'development';
  const errors = [];
  const warnings = [];

  if (env === 'test') {
    return { ok: true, errors, warnings };
  }

  if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    errors.push('JWT_SECRET is missing. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
  } else if (isWeakOrPlaceholder(process.env.JWT_SECRET)) {
    if (env === 'production') {
      errors.push('JWT_SECRET is too weak or uses a placeholder value for production.');
    } else {
      warnings.push('JWT_SECRET looks short or uses a known placeholder. Replace it with a strong random 32+ char secret before deploying.');
    }
  }

  const mongoUri = getMongoUri();
  if (!mongoUri) {
    errors.push('MONGODB_URI (or MONGO_URI) is missing or still contains placeholder values.');
  }

  if (!process.env.AI_SERVICE_URL) {
    warnings.push('AI_SERVICE_URL is not set; defaulting to http://127.0.0.1:8000.');
  }

  const smtpConfigured =
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    !process.env.SMTP_USER.includes('your_email') &&
    !process.env.SMTP_PASS.includes('your_16_character') &&
    !process.env.SMTP_PASS.includes('your_google_app_password');
  if (!smtpConfigured) {
    warnings.push('SMTP credentials are not configured; OTP codes will only be logged in server console (development mode only).');
  }

  if (!getSuperAdminEmail()) {
    warnings.push('SUPERADMIN_EMAIL (or SUPER_ADMIN_EMAIL) is not configured or uses an example address.');
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

module.exports = {
  getJwtSecret,
  getMongoUri,
  getSuperAdminEmail,
  getAdminEmails,
  resolveEffectiveRole,
  validateEnv,
};
