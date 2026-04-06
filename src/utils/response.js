/**
 * Standardised JSON response helpers.
 * All responses share the same envelope: { success, message, data }.
 */

// General success — message comes before the rarely-needed statusCode override
const success = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

// 201 Created shorthand
const created = (res, data, message = 'Created successfully') =>
  res.status(201).json({ success: true, message, data });

// Paginated list — appends a meta block alongside the data array
const paginated = (res, data, meta) =>
  res.status(200).json({ success: true, message: 'Success', data, meta });

module.exports = { success, created, paginated };
