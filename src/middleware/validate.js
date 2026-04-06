const { AppError } = require('../utils/errors');

/**
 * Middleware factory: validate(schema, target)
 * Validates req[target] against a Joi schema, returning 400 on failure.
 * Strips unrecognised fields and coerces types before passing to the handler.
 *
 * @param {import('joi').Schema} schema
 * @param {'body' | 'query' | 'params'} target
 */
const validate = (schema, target = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[target], {
    abortEarly: false,  // report all failures, not just the first
    stripUnknown: true, // drop fields not declared in the schema
  });

  if (error) {
    const message = error.details.map((d) => d.message).join('; ');
    return next(new AppError(message, 400));
  }

  req[target] = value;
  next();
};

module.exports = { validate };
