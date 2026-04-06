/**
 * Application-level error class.
 * Decoupled from middleware so any layer (service, util, etc.) can throw it
 * without creating a cross-layer dependency on the middleware folder.
 *
 * Usage:
 *   throw new AppError('Not found.', 404);
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // separates known app errors from unexpected crashes
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };
