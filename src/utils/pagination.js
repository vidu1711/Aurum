/**
 * Parse and normalise pagination query params.
 * @param {object} query - Express req.query
 * @returns {{ page, limit, skip }}
 */
const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(query.limit, 10) || 10, 100); // cap at 100
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Build the meta object returned with paginated responses.
 */
const buildMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNext: page * limit < total,
  hasPrev: page > 1,
});

module.exports = { parsePagination, buildMeta };
