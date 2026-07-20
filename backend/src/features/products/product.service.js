import Product from "./product.model.js";
import Category from "../category/category.model.js";
import generateSlug from "../../shared/utils.js";

export const getAllProducts = async () => {
  const products = await Product.find({ isActive: { $ne: false } })
    .populate({ path: "category", match: { isActive: { $ne: false } } })
    .sort({ createdAt: -1 });
  return products.filter((product) => product.category);
};

export const getProductById = async (id) => {
  return await Product.findOne({ _id: id, isActive: { $ne: false } }).populate({
    path: "category",
    match: { isActive: { $ne: false } },
  });
};

const ensureCategoryExists = async (categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) {
    const error = new Error("Category not found.");
    error.statusCode = 400;
    throw error;
  }
};

export const createProduct = async (payload) => {
  const slug = generateSlug(payload.name);
  await ensureCategoryExists(payload.category);

  const existingProduct = await Product.findOne({
    $or: [{ name: payload.name }, { slug }],
  });

  if (existingProduct) {
    const error = new Error("Product already exists.");
    error.statusCode = 400;
    throw error;
  }

  const product = new Product({ ...payload, slug });
  await product.save();
  return await product.populate("category");
};

export const updateProduct = async (id, payload) => {
  const product = await Product.findById(id);
  if (!product) return null;

  const updates = { ...payload };

  if (typeof payload.category !== "undefined") {
    await ensureCategoryExists(payload.category);
  }

  if (typeof payload.name !== "undefined" && payload.name !== product.name) {
    const slug = generateSlug(payload.name);
    const existingProduct = await Product.findOne({
      $or: [{ name: payload.name }, { slug }],
      _id: { $ne: product._id },
    });

    if (existingProduct) {
      const error = new Error(
        "Another product with this name or slug already exists.",
      );
      error.statusCode = 400;
      throw error;
    }

    updates.slug = slug;
  }

  Object.assign(product, updates);
  await product.save();
  return await product.populate("category");
};

export const deleteProduct = async (id) => {
  return await Product.findByIdAndDelete(id);
};
