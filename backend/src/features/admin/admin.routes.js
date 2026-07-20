import express from "express";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validator.middleware.js";
import { createUser, getAnalytics, getCategories, getProducts, getUsers, updateUser } from "./admin.controller.js";
import { createManagedUserSchema, updateManagedUserSchema } from "./admin.validation.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin", "super-admin"));
router.get("/analytics", getAnalytics);
router.get("/categories", getCategories);
router.get("/products", getProducts);
router.get("/users", getUsers);
router.post("/users", validate(createManagedUserSchema), createUser);
router.put("/users/:id", validate(updateManagedUserSchema), updateUser);

export default router;
