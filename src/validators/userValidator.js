const Joi = require('joi');
const { ROLES, STATUSES } = require('../constants');

const roleValues   = Object.values(ROLES);
const statusValues = Object.values(STATUSES);

const loginSchema = Joi.object({
  email:    Joi.string().email().lowercase().trim().required(),
  password: Joi.string().min(6).required(),
});

const createUserSchema = Joi.object({
  name:     Joi.string().trim().min(2).max(100).required(),
  email:    Joi.string().email().lowercase().trim().required(),
  password: Joi.string().min(6).max(128).required(),
  role:     Joi.string().valid(...roleValues).default(ROLES.VIEWER),
  status:   Joi.string().valid(...statusValues).default(STATUSES.ACTIVE),
});

const updateUserSchema = Joi.object({
  name:   Joi.string().trim().min(2).max(100),
  role:   Joi.string().valid(...roleValues),
  status: Joi.string().valid(...statusValues),
}).min(1);

const listUsersSchema = Joi.object({
  role:   Joi.string().valid(...roleValues),
  status: Joi.string().valid(...statusValues),
  page:   Joi.number().integer().min(1).default(1),
  limit:  Joi.number().integer().min(1).max(100).default(10),
});

module.exports = { loginSchema, createUserSchema, updateUserSchema, listUsersSchema };
