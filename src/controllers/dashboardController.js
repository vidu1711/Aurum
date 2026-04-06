const dashboardService = require('../services/dashboardService');
const { asyncHandler } = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const getSummary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary();
  success(res, data);
});

const getCategoryTotals = asyncHandler(async (req, res) => {
  const data = await dashboardService.getCategoryTotals();
  success(res, data);
});

const getMonthlyTrends = asyncHandler(async (req, res) => {
  const data = await dashboardService.getMonthlyTrends();
  success(res, data);
});

const getRecentTransactions = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRecentTransactions();
  success(res, data);
});

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentTransactions };
