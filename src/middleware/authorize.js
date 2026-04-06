const { AppError } = require('../utils/errors');
const { ROLES } = require('../constants');
const { authenticateUser } = require('./authenticate');

/**
 * Role hierarchy — higher value = more permissions.
 * Any role satisfies checks for all roles at or below its own level.
 */
const ROLE_HIERARCHY = Object.freeze({
  [ROLES.VIEWER]:  0,
  [ROLES.ANALYST]: 1,
  [ROLES.ADMIN]:   2,
});

/**
 * Pure authorization middleware factory.
 * Asserts req.user.role meets the minimum required level.
 * Assumes authenticateUser has already run (req.user is set).
 *
 * @param {string} minimumRole - Least-privileged role allowed (from ROLES constant)
 */
const authorizeMinimumRole = (minimumRole) => (req, res, next) => {
  const userLevel     = ROLE_HIERARCHY[req.user.role]  ?? -1;
  const requiredLevel = ROLE_HIERARCHY[minimumRole]    ?? 99;

  if (userLevel < requiredLevel) {
    return next(
      new AppError(
        `Access denied. Requires at least ${minimumRole} role. Your role: ${req.user.role}.`,
        403
      )
    );
  }

  next();
};

/**
 * protect(minimumRole) — the single entry point for all protected routes.
 *
 * Combines authentication + hierarchy-based authorization into one call,
 * eliminating the possibility of accidentally omitting either step.
 *
 * Returns an array so Express applies both middleware in sequence.
 *
 * Usage:
 *   // Uniform routers — apply to all routes in the file:
 *   router.use(protect(ROLES.ADMIN));
 *
 *   // Mixed routers — apply per route:
 *   router.get('/',    protect(ROLES.VIEWER),  listRecords);
 *   router.post('/',   protect(ROLES.ADMIN),   createRecord);
 *
 * Hierarchy (lowest → highest):  VIEWER → ANALYST → ADMIN
 *   protect(ROLES.VIEWER)   → any authenticated user
 *   protect(ROLES.ANALYST)  → ANALYST and ADMIN
 *   protect(ROLES.ADMIN)    → ADMIN only
 *
 * @param {string} minimumRole - Default: ROLES.VIEWER (any authenticated user)
 */
const protect = (minimumRole = ROLES.VIEWER) => [
  authenticateUser,
  authorizeMinimumRole(minimumRole),
];

/**
 * Escape hatch: explicit allowlist check (non-hierarchical).
 * Use only when the required roles do NOT follow the hierarchy,
 * e.g. allowing ANALYST but NOT ADMIN for a specific action.
 * For normal cases, prefer protect().
 *
 * Must be preceded by authenticateUser (or protect) in the middleware chain.
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied. Allowed: ${allowedRoles.join(', ')}. Your role: ${req.user.role}.`,
        403
      )
    );
  }
  next();
};

module.exports = { protect, authorizeRoles, ROLE_HIERARCHY };
