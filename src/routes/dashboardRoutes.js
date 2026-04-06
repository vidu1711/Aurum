const { Router } = require('express');
const {
  getSummary, getCategoryTotals, getMonthlyTrends, getRecentTransactions,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authorize');
const { ROLES } = require('../constants');

const router = Router();

// Every dashboard route requires at least ANALYST role — applied once.
router.use(protect(ROLES.ANALYST));

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Aggregated financial insights (Analyst and Admin)
 *
 * /dashboard/summary:
 *   get:
 *     summary: Total income, total expenses, and net balance
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Summary totals
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalIncome:   { type: number }
 *                 totalExpenses: { type: number }
 *                 netBalance:    { type: number }
 */
router.get('/summary', getSummary);

/**
 * @swagger
 * /dashboard/category:
 *   get:
 *     summary: Income and expense totals grouped by category
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Array of category totals }
 */
router.get('/category', getCategoryTotals);

/**
 * @swagger
 * /dashboard/trends:
 *   get:
 *     summary: Monthly income and expense aggregation (YYYY-MM buckets)
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Array of monthly trend objects }
 */
router.get('/trends', getMonthlyTrends);

/**
 * @swagger
 * /dashboard/recent:
 *   get:
 *     summary: Last 5 financial transactions
 *     tags: [Dashboard]
 *     responses:
 *       200: { description: Array of recent records }
 */
router.get('/recent', getRecentTransactions);

module.exports = router;
