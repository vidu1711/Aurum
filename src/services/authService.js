const prisma = require('../config/database');
const { comparePassword } = require('../utils/hash');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../utils/errors');
const { STATUSES } = require('../constants');

/**
 * Authenticate a user with email + password and return a signed JWT.
 * @returns {{ token: string, user: object }}
 */
const login = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Generic message to prevent user-enumeration attacks
  if (!user) throw new AppError('Invalid email or password.', 401);

  if (user.status === STATUSES.INACTIVE) {
    throw new AppError('Account is deactivated. Contact an administrator.', 403);
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new AppError('Invalid email or password.', 401);

  const token = signToken({ id: user.id, role: user.role });

  const { password: _pw, ...safeUser } = user;
  return { token, user: safeUser };
};

module.exports = { login };
