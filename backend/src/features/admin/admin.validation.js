import Joi from "joi";

export const createManagedUserSchema = Joi.object({
  name: Joi.string().trim().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().trim().allow("").optional(),
  role: Joi.string().valid("user", "admin").default("user"),
});

export const updateManagedUserSchema = Joi.object({
  name: Joi.string().trim().min(3).max(50),
  phone: Joi.string().trim().allow("", null),
  role: Joi.string().valid("user", "admin"),
  isActive: Joi.boolean(),
}).min(1);
