const { Router } = require('express');
const { loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { loginSchema } = require('../validators/userValidator');
const { ROLES } = require('../constants');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 *
 * /auth/login:
 *   post:
 *     summary: Login and receive a JWT token
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *     responses:
 *       200: { description: Login successful — returns JWT token }
 *       401: { description: Invalid credentials }
 */
router.post('/login', validate(loginSchema), loginUser);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get the currently authenticated user
 *     tags: [Auth]
 *     responses:
 *       200: { description: Current user info }
 *       401: { description: Not authenticated }
 */
router.get('/me', protect(ROLES.VIEWER), getMe);

module.exports = router;
