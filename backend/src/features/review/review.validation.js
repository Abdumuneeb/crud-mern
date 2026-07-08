import Joi from "joi";

export const createReviewValidation = Joi.object({
  product_id: Joi.string().hex().length(24).required().messages({
    "string.empty": "Product ID is required",
    "string.hex": "Product ID must be valid",
    "string.length": "Product ID must be valid",
    "any.required": "Product ID is required",
  }),

  order_id: Joi.string().hex().length(24).required().messages({
    "string.empty": "Order ID is required",
    "string.hex": "Order ID must be valid",
    "string.length": "Order ID must be valid",
    "any.required": "Order ID is required",
  }),

  rating: Joi.number().integer().min(1).max(5).required().messages({
    "number.base": "Rating must be a number",
    "number.integer": "Rating must be a whole number",
    "number.min": "Rating must be at least 1",
    "number.max": "Rating cannot be more than 5",
    "any.required": "Rating is required",
  }),

  comment: Joi.string().trim().min(3).max(500).required().messages({
    "string.empty": "Comment is required",
    "string.min": "Comment must be at least 3 characters",
    "string.max": "Comment cannot be more than 500 characters",
    "any.required": "Comment is required",
  }),
});

export const updateReviewValidation = Joi.object({
  rating: Joi.number().integer().min(1).max(5).optional().messages({
    "number.base": "Rating must be a number",
    "number.integer": "Rating must be a whole number",
    "number.min": "Rating must be at least 1",
    "number.max": "Rating cannot be more than 5",
  }),

  comment: Joi.string().trim().min(3).max(500).optional().messages({
    "string.min": "Comment must be at least 3 characters",
    "string.max": "Comment cannot be more than 500 characters",
  }),
}).min(1);

export const approveReviewValidation = Joi.object({
  isApproved: Joi.boolean().required().messages({
    "boolean.base": "isApproved must be true or false",
    "any.required": "isApproved is required",
  }),
});
