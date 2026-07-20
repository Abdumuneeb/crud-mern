import Category from "./category.model.js";
import generateSlug from "../../shared/utils.js";

export const createCategory = async (payload) => {
  const { name, description, isActive } = payload;
  const slug = generateSlug(name);

  const existingCategory = await Category.findOne({
    $or: [{ name }, { slug }],
  });

  if (existingCategory) {
    const error = new Error("Category already exists.");
    error.statusCode = 400;
    throw error;
  }

  return await Category.create([{ name, slug, description, isActive }]);
};

export const getAllCategories = async () => {
  return await Category.find({ isActive: { $ne: false } }).sort({ createdAt: -1 });
};

export const getCategoryById = async (id) => {
  return await Category.findOne({ _id: id, isActive: { $ne: false } });
};

export const updateCategory = async (id, payload) => {
  const { name, description, isActive } = payload;

  const category = await Category.findById(id);
  if (!category) {
    const error = new Error("Category not found.");
    error.statusCode = 404;
    throw error;
  }

  const updates = {};

  if (typeof name !== "undefined" && name !== category.name) {
    const slug = generateSlug(name);
    const existingCategory = await Category.findOne({
      $or: [{ name }, { slug }],
      _id: { $ne: category._id },
    });

    if (existingCategory) {
      const error = new Error(
        "Another category with this name or slug already exists.",
      );
      error.statusCode = 400;
      throw error;
    }

    updates.name = name;
    updates.slug = slug;
  }

  if (typeof description !== "undefined") updates.description = description;
  if (typeof isActive !== "undefined") updates.isActive = isActive;

  if (Object.keys(updates).length === 0) return category;

  Object.assign(category, updates);
  return await category.save();
};

export const deleteCategory = async (id) => {
  return await Category.findByIdAndDelete(id);
};
