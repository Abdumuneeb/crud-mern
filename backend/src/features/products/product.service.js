import Product from "./product.model.js";

export const getAllProducts = async () => {
  return await Product.find().sort({ createdAt: -1 });
};

export const getProductById = async (id) => {
  return await Product.findById(id);
};

export const createProduct = async (payload) => {
  const product = new Product(payload);
  return await product.save();
};

export const updateProduct = async (id, payload) => {
  return await Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
};

export const deleteProduct = async (id) => {
  return await Product.findByIdAndDelete(id);
};
