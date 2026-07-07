import express from "express";

import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "./cart.controller.js";

import {
  addToCartValidation,
  updateCartItemValidation,
} from "./cart.validation.js";
import { validate } from "../../middleware/validator.middleware.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/", validate(addToCartValidation), addToCart);

router.get("/", getCart);

router.put("/:productId", validate(updateCartItemValidation), updateCartItem);

router.delete("/:productId", removeCartItem);

router.delete("/", clearCart);

export default router;
