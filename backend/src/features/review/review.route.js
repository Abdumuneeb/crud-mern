import express from "express";

import {
  createReview,
  getProductReviews,
  getMyReviews,
  updateReview,
  deleteReview,
  getAllReviews,
  approveReview,
} from "./review.controller.js";

import { validate } from "../../middleware/validator.middleware.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";

import {
  createReviewValidation,
  updateReviewValidation,
  approveReviewValidation,
} from "./review.validation.js";

const router = express.Router();

router.get("/product/:productId", getProductReviews);

router.use(protect);

router.post("/", validate(createReviewValidation), createReview);

router.get("/my-reviews", getMyReviews);

router.put("/:id", validate(updateReviewValidation), updateReview);

router.delete("/:id", deleteReview);

router.get("/admin/all", authorizeRoles("admin"), getAllReviews);

router.put(
  "/:id/approve",
  authorizeRoles("admin"),
  validate(approveReviewValidation),
  approveReview,
);

export default router;
