import express from "express";

import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
} from "./user.controller.js";

import { validate } from "../../middleware/validator.middleware.js";

import { protect } from "../../middleware/auth.middleware.js";
import {
  userValidationSchema as registerValidation,
  loginValidationSchema as loginValidation,
  updateProfileValidation,
} from "./user.validations.js";

const router = express.Router();

router.post("/register", validate(registerValidation), registerUser);

router.post("/login", validate(loginValidation), loginUser);

router.get("/profile", protect, getUserProfile);

router.put(
  "/profile",
  protect,
  validate(updateProfileValidation),
  updateUserProfile,
);

export default router;
