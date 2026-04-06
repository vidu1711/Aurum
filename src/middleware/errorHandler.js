/**
 * Centralised error-handling middleware.
 * Catches all errors forwarded via next(err) and returns a consistent JSON response.
 * Must be registered LAST in the Express middleware chain.
 */

const { NODE_ENV } = require('../config/env');
const { AppError } = require('../utils/errors');

// Map well-known third-party error codes to clean HTTP responses
const normaliseError = (err) => {
  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    return new AppError(
      `Duplicate value: ${err.meta?.target?.join(', ')} already exists.`,
      409
    );
  }
  // Prisma record not found
  if (err.code === 'P2025') {
    return new AppError('Record not found.', 404);
  }
  // JWT errors
  if (err.name === 'JsonWebTokenError') return new AppError('Invalid token.', 401);
  if (err.name === 'TokenExpiredError') return new AppError('Token has expired.', 401);

  return err; // pass through as-is
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const resolved = normaliseError(err);
  const statusCode = resolved.statusCode || 500;
  const message = resolved.message || 'Internal server error.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(NODE_ENV === 'development' && { stack: resolved.stack }),
  });
};

// Re-export AppError so existing callers that happen to import it from here
// still work without a forced migration.
module.exports = { errorHandler, AppError };
