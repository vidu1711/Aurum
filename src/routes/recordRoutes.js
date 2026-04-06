const { Router } = require('express');
const {
  createRecord, listRecords, getRecord, updateRecord, deleteRecord,
} = require('../controllers/recordController');
const { protect } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { createRecordSchema, updateRecordSchema, listRecordsSchema } = require('../validators/recordValidator');
const { ROLES } = require('../constants');

const router = Router();

// Each route explicitly declares its minimum required role.
// Read routes are open to all authenticated users (VIEWER+).
// Write routes are restricted to ADMIN.

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial records management
 *
 * /records:
 *   post:
 *     summary: Create a financial record (Admin only)
 *     tags: [Records]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:   { type: number, minimum: 0.01 }
 *               type:     { type: string, enum: [INCOME, EXPENSE] }
 *               category: { type: string }
 *               date:     { type: string, format: date }
 *               notes:    { type: string }
 *     responses:
 *       201: { description: Record created }
 *       400: { description: Validation error }
 */
router.post('/', protect(ROLES.ADMIN), validate(createRecordSchema), createRecord);

/**
 * @swagger
 * /records:
 *   get:
 *     summary: List records with optional filters and pagination (Viewer+)
 *     tags: [Records]
 *     parameters:
 *       - { in: query, name: type,      schema: { type: string, enum: [INCOME, EXPENSE] } }
 *       - { in: query, name: category,  schema: { type: string } }
 *       - { in: query, name: dateFrom,  schema: { type: string, format: date } }
 *       - { in: query, name: dateTo,    schema: { type: string, format: date } }
 *       - { in: query, name: page,      schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit,     schema: { type: integer, default: 10 } }
 *       - { in: query, name: sortBy,    schema: { type: string, enum: [date, amount, createdAt], default: date } }
 *       - { in: query, name: sortOrder, schema: { type: string, enum: [asc, desc], default: desc } }
 *     responses:
 *       200: { description: Paginated records list }
 */
router.get('/', protect(ROLES.VIEWER), validate(listRecordsSchema, 'query'), listRecords);

/**
 * @swagger
 * /records/{id}:
 *   get:
 *     summary: Get a single record by ID (Viewer+)
 *     tags: [Records]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Record object }
 *       404: { description: Not found }
 */
router.get('/:id', protect(ROLES.VIEWER), getRecord);

/**
 * @swagger
 * /records/{id}:
 *   put:
 *     summary: Update a record (Admin only)
 *     tags: [Records]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:   { type: number }
 *               type:     { type: string, enum: [INCOME, EXPENSE] }
 *               category: { type: string }
 *               date:     { type: string, format: date }
 *               notes:    { type: string }
 *     responses:
 *       200: { description: Updated record }
 *       404: { description: Not found }
 */
router.put('/:id', protect(ROLES.ADMIN), validate(updateRecordSchema), updateRecord);

/**
 * @swagger
 * /records/{id}:
 *   delete:
 *     summary: Soft-delete a record (Admin only)
 *     tags: [Records]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Deleted successfully }
 *       404: { description: Not found }
 */
router.delete('/:id', protect(ROLES.ADMIN), deleteRecord);

module.exports = router;
