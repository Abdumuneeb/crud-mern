import express from "express";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "./category.controller.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.post("/", protect, authorizeRoles("admin", "super-admin"), createCategory);
router.put("/:id", protect, authorizeRoles("admin", "super-admin"), updateCategory);
router.delete("/:id", protect, authorizeRoles("admin", "super-admin"), deleteCategory);

export default router;
