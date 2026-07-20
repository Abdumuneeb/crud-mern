// backend/src/features/products/product.validation.js
import Joi from "joi";

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().hex().length(24).required(),
  price: Joi.number().min(0).required(),
  stock: Joi.number().integer().min(0).required(),
  image: Joi.string().trim().uri().required(),
  brand: Joi.string().trim().max(100).allow("", null).optional(),
  isActive: Joi.boolean().optional(),
  description: Joi.string().trim().max(500).allow("").optional(),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  category: Joi.string().hex().length(24),
  price: Joi.number().min(0),
  stock: Joi.number().integer().min(0),
  image: Joi.string().trim().uri(),
  brand: Joi.string().trim().max(100).allow("", null),
  isActive: Joi.boolean(),
  description: Joi.string().trim().max(500).allow(""),
}).min(1);
