const { login } = require('../services/authService');
const { asyncHandler } = require('../utils/asyncHandler');
const { success } = require('../utils/response');

/**
 * POST /auth/login
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await login(email, password);
  success(res, result, 'Login successful.');
});

/**
 * GET /auth/me
 * req.user is set by the authenticateUser middleware.
 */
const getMe = (req, res) => success(res, req.user, 'Authenticated user info.');

module.exports = { loginUser, getMe };
