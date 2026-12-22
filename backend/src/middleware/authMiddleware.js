const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');
const { getJwtSecret, resolveEffectiveRole } = require('../config/env');

// Protect routes: Verifies JWT token and attaches user to req
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Authentication required. Please provide a valid Bearer token.',
      },
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 401,
          message: 'User belonging to this authentication token no longer exists.',
        },
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: {
          code: 403,
          message: 'Your account has been deactivated. Please contact municipal support.',
        },
      });
    }

    // Role Change / Password Reset Session Invalidation Guard
    if (
      decoded.tokenVersion !== undefined &&
      user.tokenVersion !== undefined &&
      decoded.tokenVersion !== user.tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        error: {
          code: 401,
          message: 'Your security role or session has been updated. Please sign in again.',
        },
      });
    }

    // Env-driven single source of truth for effective RBAC role
    const effectiveRole = resolveEffectiveRole(user.email, user.role);
    if (effectiveRole !== user.role) {
      const previousRole = user.role;
      user.role = effectiveRole;
      await user.save({ validateBeforeSave: false });
      try {
        await AuditLog.create({
          performedBy: user._id,
          targetUser: user._id,
          action: 'ROLE_CHANGE',
          previousValue: previousRole,
          newValue: effectiveRole,
          reason: 'Synced effective role from SUPERADMIN_EMAIL / ADMIN_EMAILS environment configuration',
          ipAddress: req.ip || '127.0.0.1',
        });
      } catch {}
    }

    req.user = user;
    req.effectiveRole = effectiveRole;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Invalid or expired token. Please log in again.',
      },
    });
  }
};

// Grant access to specific roles (RBAC Guard with SUPER_ADMIN hierarchy)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Authentication required.' },
      });
    }

    const userRole = req.effectiveRole || resolveEffectiveRole(req.user.email, req.user.role);

    // Direct match
    const hasRole = roles.includes(userRole);

    // Hierarchy: SUPER_ADMIN has access to any endpoint authorized for ADMIN
    const isSuperAdminInherited = userRole === 'SUPER_ADMIN' && roles.includes('ADMIN');

    if (!hasRole && !isSuperAdminInherited) {
      return res.status(403).json({
        success: false,
        error: {
          code: 403,
          message: `Forbidden: User role '${userRole}' is unauthorized to perform this action. Required role(s): ${roles.join(', ')}`,
        },
      });
    }

    next();
  };
};

const requireRole = authorize;

module.exports = { protect, authorize, requireRole, resolveEffectiveRole };
