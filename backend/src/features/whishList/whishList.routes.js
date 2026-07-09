import express from "express";

import {
  addToWishlistController,
  getMyWishlistController,
  removeFromWishlistController,
  clearWishlistController,
  checkProductInWishlistController,
  toggleWishlistController,
} from "./whishList.controllor.js";

import { protect } from "../../middleware/auth.middleware.js";
import validateParams from "../../middleware/validateParams.middleware.js";

import { productIdParamValidation } from "./whishList.validation.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyWishlistController);

router.post(
  "/:productId",
  validateParams(productIdParamValidation),
  addToWishlistController,
);

router.post(
  "/toggle/:productId",
  validateParams(productIdParamValidation),
  toggleWishlistController,
);

router.get(
  "/check/:productId",
  validateParams(productIdParamValidation),
  checkProductInWishlistController,
);

router.delete(
  "/:productId",
  validateParams(productIdParamValidation),
  removeFromWishlistController,
);

router.delete("/", clearWishlistController);

export default router;
