import Joi from "joi";

export const userValidationSchema = Joi.object({
  name: Joi.string().trim().min(3).max(50).required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name is required",
    "string.min": "Name must be at least 3 characters long",
    "string.max": "Name must be at most 50 characters long",
    "any.required": "Name is required",
  }),
  email: Joi.string().email().required().messages({
    "string.base": "Email must be a string",
    "string.empty": "Email is required",
    "string.email": "Email must be a valid email address",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.base": "Password must be a string",
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters long",
    "any.required": "Password is required",
  }),
  phone: Joi.string().trim().optional().messages({
    "string.base": "Phone must be a string",
    "string.empty": "Phone cannot be empty",
  }),
  role: Joi.string().valid("user", "admin", "super-admin").optional().messages({
    "string.base": "Role must be a string",
    "any.only": "Role must be one of 'user', 'admin', or 'super-admin'",
  }),
  isActive: Joi.boolean().optional().messages({
    "boolean.base": "isActive must be a boolean value",
  }),
});

export const loginValidationSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.base": "Email must be a string",
    "string.empty": "Email is required",
    "string.email": "Email must be a valid email address",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.base": "Password must be a string",
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters long",
    "any.required": "Password is required",
  }),
});

export const updateProfileValidation = Joi.object({
  name: Joi.string().trim().min(2).max(50).optional(),

  phone: Joi.string().trim().allow(null, "").optional(),
}).min(1);
