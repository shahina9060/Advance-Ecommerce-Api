const Joi = require('joi');

const productCreateSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow(''),
  price: Joi.number().positive().required(),
  availableStock: Joi.number().integer().min(0).required()
});

const productUpdateSchema = Joi.object({
  name: Joi.string().optional(),
  description: Joi.string().allow('').optional(),
  price: Joi.number().positive().optional(),
  availableStock: Joi.number().integer().min(0).optional()
});

module.exports = { productCreateSchema, productUpdateSchema };
