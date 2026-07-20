import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
} from "./order.controller.js";

import { validate } from "../../middleware/validator.middleware.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";

import {
  createOrderValidation,
  updateOrderStatusValidation,
} from "./order.validation.js";

const router = express.Router();

router.use(protect);

router.post("/", validate(createOrderValidation), createOrder);

router.get("/my-orders", getMyOrders);

router.get("/admin/all", authorizeRoles("admin", "super-admin"), getAllOrders);

router.get("/:id", getOrderById);

router.put("/:id/cancel", cancelMyOrder);

router.put(
  "/:id/status",
  authorizeRoles("admin", "super-admin"),
  validate(updateOrderStatusValidation),
  updateOrderStatus,
);

export default router;
