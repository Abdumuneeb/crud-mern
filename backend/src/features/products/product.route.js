import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProduct,
  updateProduct,
} from "./product.controller.js";
import { validate } from "../../middleware/validator.middleware.js";
import {
  createProductSchema,
  updateProductSchema,
} from "./product.validations.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/:id", getProduct);
router.post(
  "/",
  protect,
  authorizeRoles("admin", "super-admin"),
  validate(createProductSchema),
  createProduct,
);
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "super-admin"),
  validate(updateProductSchema),
  updateProduct,
);
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "super-admin"),
  deleteProduct,
);

export default router;
