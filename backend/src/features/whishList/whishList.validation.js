import Joi from "joi";

export const productIdParamValidation = Joi.object({
  productId: Joi.string().hex().length(24).required().messages({
    "string.empty": "Product ID is required",
    "string.hex": "Product ID must be valid",
    "string.length": "Product ID must be valid",
    "any.required": "Product ID is required",
  }),
});
