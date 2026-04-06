const bcrypt = require('bcryptjs');
const { BCRYPT_SALT_ROUNDS } = require('../config/env');

/**
 * Hash a plain-text password.
 * @param {string} password
 * @returns {Promise<string>} Hashed password
 */
const hashPassword = (password) => bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

/**
 * Compare a plain-text password against a stored hash.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
const comparePassword = (password, hash) => bcrypt.compare(password, hash);

module.exports = { hashPassword, comparePassword };
