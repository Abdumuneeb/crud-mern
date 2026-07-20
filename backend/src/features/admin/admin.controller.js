import mongoose from "mongoose";
import * as adminService from "./admin.service.js";

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getUsers = async (req, res, next) => {
  try {
    const users = await adminService.getUsers();
    res.json({ success: true, data: users, total: users.length });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await adminService.getCategories();
    res.json({ success: true, data: categories, total: categories.length });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const products = await adminService.getProducts();
    res.json({ success: true, data: products, total: products.length });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const user = await adminService.createUser(req.body, req.user.role);
    res.status(201).json({ success: true, message: "User created successfully", data: user });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }
    const user = await adminService.updateUser(req.params.id, req.body, req.user);
    res.json({ success: true, message: "User updated successfully", data: user });
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await adminService.getAnalytics();
    res.json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
};
