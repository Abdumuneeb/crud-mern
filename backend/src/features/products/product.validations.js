// backend/src/features/products/product.validation.js
import Joi from "joi";

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().trim().min(2).max(50).required(),
  price: Joi.number().min(0).required(),
  stock: Joi.number().integer().min(0).required(),
  image: Joi.string().trim().uri().required(),
  description: Joi.string().trim().max(500).allow("").optional(),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  category: Joi.string().trim().min(2).max(50),
  price: Joi.number().min(0),
  stock: Joi.number().integer().min(0),
  image: Joi.string().trim().uri(),
  description: Joi.string().trim().max(500).allow(""),
}).min(1);
