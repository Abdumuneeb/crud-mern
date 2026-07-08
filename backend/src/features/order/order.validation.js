import Joi from "joi";

export const createOrderValidation = Joi.object({
  shippingAddress: Joi.object({
    fullName: Joi.string().trim().min(2).max(80).required().messages({
      "string.empty": "Full name is required",
      "any.required": "Full name is required",
    }),

    phone: Joi.string().trim().min(8).max(20).required().messages({
      "string.empty": "Phone number is required",
      "any.required": "Phone number is required",
    }),

    address: Joi.string().trim().min(5).max(300).required().messages({
      "string.empty": "Address is required",
      "any.required": "Address is required",
    }),

    city: Joi.string().trim().min(2).max(80).required().messages({
      "string.empty": "City is required",
      "any.required": "City is required",
    }),

    postalCode: Joi.string().trim().allow(null, "").optional(),

    country: Joi.string().trim().min(2).max(80).default("Pakistan"),
  }).required(),

  paymentMethod: Joi.string().valid("COD").default("COD").messages({
    "any.only": "Currently only COD payment is supported",
  }),
});

export const updateOrderStatusValidation = Joi.object({
  orderStatus: Joi.string()
    .valid(
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    )
    .required()
    .messages({
      "any.only": "Invalid order status",
      "any.required": "Order status is required",
    }),
});
