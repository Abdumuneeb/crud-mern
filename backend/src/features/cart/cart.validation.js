import Joi from "joi";

export const addToCartValidation = Joi.object({
  product_id: Joi.string().hex().length(24).required().messages({
    "string.empty": "Product ID is required",
    "string.hex": "Product ID must be valid",
    "string.length": "Product ID must be valid",
  }),

  quantity: Joi.number().integer().min(1).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity must be at least 1",
    "any.required": "Quantity is required",
  }),
});

export const updateCartItemValidation = Joi.object({
  quantity: Joi.number().integer().min(1).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity must be at least 1",
    "any.required": "Quantity is required",
  }),
});
