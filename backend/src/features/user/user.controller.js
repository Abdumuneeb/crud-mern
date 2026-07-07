import * as userService from "./user.service.js";
import {
  userValidationSchema,
  loginValidationSchema,
  updateProfileValidation,
} from "./user.validations.js";

export const registerUser = async (req, res, next) => {
  try {
    const { error } = userValidationSchema.validate(req.body);

    if (error) {
      throw new Error(error.details[0].message);
    }

    const { user, token } = await userService.registerUser(req.body);

    res.status(201).json({
      status: true,
      user,
      token,
      message: "User registered successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { error } = loginValidationSchema.validate(req.body);
    error &&
      res
        .status(400)
        .json({ success: false, message: error.details[0].message });

    const { user, token } = await userService.loginUser(req.body);
    res.json({
      status: true,
      user,
      token,
      message: "User logged in successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    const user = await userService.getUserProfile(req.user._id);
    res.json({
      status: true,
      user,
      message: "User profile fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const { error } = updateProfileValidation.validate(req.body);
    if (error) {
      throw new Error(error.details[0].message);
    }

    const user = await userService.updateUserProfile(req.user._id, req.body);
    res.json({
      status: true,
      user,
      message: "User profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
