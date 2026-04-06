const { verifyToken } = require('../utils/jwt');
const { AppError } = require('../utils/errors');
const { asyncHandler } = require('../utils/asyncHandler');
const { STATUSES } = require('../constants');
const prisma = require('../config/database');

/**
 * Verifies the Bearer JWT and loads the user from the database.
 * Attaches a password-stripped user object to req.user on success.
 * Never call this directly on routes — use protect() from authorize.js instead.
 */
const authenticateUser = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Authentication token missing.', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token); // throws JsonWebTokenError / TokenExpiredError

  const user = await prisma.user.findUnique({ where: { id: decoded.id } });

  if (!user) throw new AppError('User no longer exists.', 401);

  if (user.status === STATUSES.INACTIVE) {
    throw new AppError('Account is deactivated. Contact an administrator.', 403);
  }

  const { password: _pw, ...safeUser } = user;
  req.user = safeUser;

  next();
});

module.exports = { authenticateUser };
