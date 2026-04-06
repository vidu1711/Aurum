const prisma = require('../config/database');
const { AppError } = require('../utils/errors');
const { RECORD_SORT_FIELDS } = require('../constants');
const { parsePagination, buildMeta } = require('../utils/pagination');

// Applied to every query so soft-deleted records are always excluded
const NOT_DELETED = { isDeleted: false };

/**
 * Create a new financial record.
 */
const createRecord = async (data) => prisma.record.create({ data });

/**
 * List records with optional filters (type, category, date range) and pagination.
 */
const listRecords = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const { type, category, dateFrom, dateTo, sortBy = 'date', sortOrder = 'desc' } = query;

  const where = { ...NOT_DELETED };

  if (type)     where.type     = type;
  if (category) where.category = { contains: category }; // partial match

  if (dateFrom || dateTo) {
    where.date = {
      ...(dateFrom && { gte: new Date(dateFrom) }),
      ...(dateTo   && { lte: new Date(dateTo) }),
    };
  }

  const safeSort  = RECORD_SORT_FIELDS.includes(sortBy) ? sortBy : 'date';
  const orderBy   = { [safeSort]: sortOrder };

  const [records, total] = await Promise.all([
    prisma.record.findMany({ where, skip, take: limit, orderBy }),
    prisma.record.count({ where }),
  ]);

  return { records, meta: buildMeta(total, page, limit) };
};

/**
 * Get a single record by ID. Throws 404 if not found or soft-deleted.
 */
const getRecordById = async (id) => {
  const record = await prisma.record.findFirst({ where: { id, ...NOT_DELETED } });
  if (!record) throw new AppError('Record not found.', 404);
  return record;
};

/**
 * Full update of a record's fields.
 */
const updateRecord = async (id, data) => {
  await getRecordById(id); // 404 guard
  return prisma.record.update({ where: { id }, data });
};

/**
 * Soft-delete a record (sets isDeleted = true).
 */
const deleteRecord = async (id) => {
  await getRecordById(id); // 404 guard
  await prisma.record.update({ where: { id }, data: { isDeleted: true } });
};

module.exports = { createRecord, listRecords, getRecordById, updateRecord, deleteRecord };
