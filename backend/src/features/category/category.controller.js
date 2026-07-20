import mongoose from "mongoose";
import * as categoryService from "./category.service.js";

const isValid = (id) => mongoose.Types.ObjectId.isValid(id);

export const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: Array.isArray(category) ? category[0] : category,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req, res, next) => {
  try {
    if (!isValid(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid category ID" });

    const category = await categoryService.getCategoryById(req.params.id);
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    if (!isValid(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid category ID" });
    const category = await categoryService.updateCategory(
      req.params.id,
      req.body,
    );
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    if (!isValid(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid category ID" });
    await categoryService.deleteCategory(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    next(error);
  }
};
