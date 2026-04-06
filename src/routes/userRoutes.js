const { Router } = require('express');
const {
  createUser, listUsers, getUser, updateUser, deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { createUserSchema, updateUserSchema, listUsersSchema } = require('../validators/userValidator');
const { ROLES } = require('../constants');

const router = Router();

// Every route in this file requires ADMIN — applied once at router level.
router.use(protect(ROLES.ADMIN));

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (Admin only)
 *
 * /users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string }
 *               email:    { type: string, format: email }
 *               password: { type: string, minLength: 6 }
 *               role:     { type: string, enum: [VIEWER, ANALYST, ADMIN] }
 *               status:   { type: string, enum: [ACTIVE, INACTIVE] }
 *     responses:
 *       201: { description: User created }
 *       400: { description: Validation error }
 *       409: { description: Email already exists }
 */
router.post('/', validate(createUserSchema), createUser);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List all users with optional filters
 *     tags: [Users]
 *     parameters:
 *       - { in: query, name: role,   schema: { type: string, enum: [VIEWER, ANALYST, ADMIN] } }
 *       - { in: query, name: status, schema: { type: string, enum: [ACTIVE, INACTIVE] } }
 *       - { in: query, name: page,   schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit,  schema: { type: integer, default: 10 } }
 *     responses:
 *       200: { description: Paginated user list }
 */
router.get('/', validate(listUsersSchema, 'query'), listUsers);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a single user by ID
 *     tags: [Users]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: User object }
 *       404: { description: User not found }
 */
router.get('/:id', getUser);

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update a user's name, role or status
 *     tags: [Users]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:   { type: string }
 *               role:   { type: string, enum: [VIEWER, ANALYST, ADMIN] }
 *               status: { type: string, enum: [ACTIVE, INACTIVE] }
 *     responses:
 *       200: { description: Updated user }
 *       404: { description: User not found }
 */
router.patch('/:id', validate(updateUserSchema), updateUser);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Users]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Deleted successfully }
 *       404: { description: User not found }
 */
router.delete('/:id', deleteUser);

module.exports = router;
