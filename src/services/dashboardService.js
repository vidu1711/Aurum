const prisma = require('../config/database');
const { RECORD_TYPES } = require('../constants');

const NOT_DELETED = { isDeleted: false };

// Round a number to 2 decimal places
const round2 = (n) => parseFloat(n.toFixed(2));

/**
 * GET /dashboard/summary
 * Returns total income, total expenses, and net balance.
 */
const getSummary = async () => {
  const records = await prisma.record.findMany({
    where: NOT_DELETED,
    select: { type: true, amount: true },
  });

  const totalIncome = records
    .filter((r) => r.type === RECORD_TYPES.INCOME)
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpenses = records
    .filter((r) => r.type === RECORD_TYPES.EXPENSE)
    .reduce((sum, r) => sum + r.amount, 0);

  return {
    totalIncome:   round2(totalIncome),
    totalExpenses: round2(totalExpenses),
    netBalance:    round2(totalIncome - totalExpenses),
  };
};

/**
 * GET /dashboard/category
 * Returns income/expense totals grouped by category.
 */
const getCategoryTotals = async () => {
  const records = await prisma.record.findMany({
    where: NOT_DELETED,
    select: { category: true, type: true, amount: true },
  });

  const map = {};

  records.forEach(({ category, type, amount }) => {
    if (!map[category]) {
      map[category] = { category, income: 0, expense: 0, net: 0 };
    }
    if (type === RECORD_TYPES.INCOME) {
      map[category].income += amount;
      map[category].net   += amount;
    } else {
      map[category].expense += amount;
      map[category].net    -= amount;
    }
  });

  return Object.values(map).map(({ category, income, expense, net }) => ({
    category,
    income:  round2(income),
    expense: round2(expense),
    net:     round2(net),
  }));
};

/**
 * GET /dashboard/trends
 * Returns monthly income/expense aggregation.
 * Note: Prisma stores DateTime as epoch milliseconds in SQLite,
 * so we divide by 1000 before passing to strftime's unixepoch modifier.
 */
const getMonthlyTrends = async () => {
  const rows = await prisma.$queryRaw`
    SELECT
      strftime('%Y-%m', "date" / 1000, 'unixepoch') AS month,
      SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) AS expense
    FROM records
    WHERE isDeleted = 0
    GROUP BY strftime('%Y-%m', "date" / 1000, 'unixepoch')
    ORDER BY month ASC
  `;

  return rows.map(({ month, income, expense }) => {
    const inc = Number(income);
    const exp = Number(expense);
    return { month, income: round2(inc), expense: round2(exp), net: round2(inc - exp) };
  });
};

/**
 * GET /dashboard/recent
 * Returns the last 5 transactions ordered by date descending.
 */
const getRecentTransactions = async () =>
  prisma.record.findMany({
    where: NOT_DELETED,
    orderBy: { date: 'desc' },
    take: 5,
  });

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentTransactions };
