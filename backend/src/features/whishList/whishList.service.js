import { Wishlist } from "./whishList.model.js";
import Product from "../products/product.model.js";

export const addToWishlist = async (userId, productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  let wishlist = await Wishlist.findOne({ user_id: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user_id: userId,
      products: [productId],
    });

    return wishlist;
  }

  const alreadyExists = wishlist.products.some(
    (id) => id.toString() === productId,
  );

  if (alreadyExists) {
    throw new Error("Product already exists in wishlist");
  }

  wishlist.products.push(productId);

  await wishlist.save();

  return wishlist;
};

export const getMyWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user_id: userId }).populate({
    path: "products",
    select: "name slug image price stock brand description",
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user_id: userId,
      products: [],
    });
  }

  return wishlist;
};

export const removeFromWishlist = async (userId, productId) => {
  const wishlist = await Wishlist.findOne({ user_id: userId });

  if (!wishlist) {
    throw new Error("Wishlist not found");
  }

  const exists = wishlist.products.some((id) => id.toString() === productId);

  if (!exists) {
    throw new Error("Product not found in wishlist");
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId,
  );

  await wishlist.save();

  return wishlist;
};

export const clearWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user_id: userId });

  if (!wishlist) {
    throw new Error("Wishlist not found");
  }

  wishlist.products = [];

  await wishlist.save();

  return wishlist;
};

export const checkProductInWishlist = async (userId, productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const wishlist = await Wishlist.findOne({ user_id: userId });

  if (!wishlist) {
    return {
      isInWishlist: false,
    };
  }

  const isInWishlist = wishlist.products.some(
    (id) => id.toString() === productId,
  );

  return {
    isInWishlist,
  };
};

export const toggleWishlist = async (userId, productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  let wishlist = await Wishlist.findOne({ user_id: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user_id: userId,
      products: [productId],
    });

    return {
      wishlist,
      action: "added",
    };
  }

  const alreadyExists = wishlist.products.some(
    (id) => id.toString() === productId,
  );

  if (alreadyExists) {
    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId,
    );

    await wishlist.save();

    return {
      wishlist,
      action: "removed",
    };
  }

  wishlist.products.push(productId);

  await wishlist.save();

  return {
    wishlist,
    action: "added",
  };
};
