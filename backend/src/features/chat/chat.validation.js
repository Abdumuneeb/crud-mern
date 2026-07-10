import Joi from "joi";

export const createConversationValidation = Joi.object({
  subject: Joi.string().trim().min(2).max(120).optional(),

  order_id: Joi.string().hex().length(24).allow(null, "").optional(),
});

export const sendMessageValidation = Joi.object({
  text: Joi.string().trim().max(1000).allow("").optional(),
});

export const mongoIdParamValidation = Joi.object({
  conversationId: Joi.string().hex().length(24).required().messages({
    "string.length": "Conversation ID must be valid",
    "string.hex": "Conversation ID must be valid",
    "any.required": "Conversation ID is required",
  }),
});
