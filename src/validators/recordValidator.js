const Joi = require('joi');
const { RECORD_TYPES, RECORD_SORT_FIELDS } = require('../constants');

const typeValues = Object.values(RECORD_TYPES);

const createRecordSchema = Joi.object({
  amount:   Joi.number().positive().precision(2).required(),
  type:     Joi.string().valid(...typeValues).required(),
  category: Joi.string().trim().min(1).max(100).required(),
  date:     Joi.date().iso().required(),
  notes:    Joi.string().trim().max(500).allow('', null),
});

const updateRecordSchema = Joi.object({
  amount:   Joi.number().positive().precision(2),
  type:     Joi.string().valid(...typeValues),
  category: Joi.string().trim().min(1).max(100),
  date:     Joi.date().iso(),
  notes:    Joi.string().trim().max(500).allow('', null),
}).min(1);

const listRecordsSchema = Joi.object({
  type:      Joi.string().valid(...typeValues),
  category:  Joi.string().trim(),
  dateFrom:  Joi.date().iso(),
  dateTo:    Joi.date().iso().min(Joi.ref('dateFrom')),
  page:      Joi.number().integer().min(1).default(1),
  limit:     Joi.number().integer().min(1).max(100).default(10),
  sortBy:    Joi.string().valid(...RECORD_SORT_FIELDS).default('date'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

module.exports = { createRecordSchema, updateRecordSchema, listRecordsSchema };
