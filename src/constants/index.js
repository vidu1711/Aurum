/**
 * Domain constants — single source of truth for all enum-like string values.
 * Import from here rather than scattering magic strings across the codebase.
 */

const ROLES = Object.freeze({
  VIEWER:  'VIEWER',
  ANALYST: 'ANALYST',
  ADMIN:   'ADMIN',
});

const STATUSES = Object.freeze({
  ACTIVE:   'ACTIVE',
  INACTIVE: 'INACTIVE',
});

const RECORD_TYPES = Object.freeze({
  INCOME:  'INCOME',
  EXPENSE: 'EXPENSE',
});

// Fields allowed for sorting financial records
const RECORD_SORT_FIELDS = Object.freeze(['date', 'amount', 'createdAt']);

module.exports = { ROLES, STATUSES, RECORD_TYPES, RECORD_SORT_FIELDS };
