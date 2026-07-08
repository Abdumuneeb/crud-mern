import { Cart } from "./cart.model.js";
import Product from "../products/product.model.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const recalculateCartTotals = (cart) => {
  cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
  cart.totalAmount = cart.items.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );
};

export const addToCart = async (userId, payload) => {
  const { product_id, quantity } = payload;

  const product = await Product.findById(product_id);
  if (!product) {
    throw createError("Product not found", 404);
  }

  if (product.stock < quantity) {
    throw createError("Not enough stock available", 400);
  }

  let cart = await Cart.findOne({ user_id: userId });

  if (!cart) {
    cart = new Cart({
      user_id: userId,
      items: [
        {
          product_id,
          quantity,
          price: product.price,
        },
      ],
    });
    recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  const existingItem = cart.items.find(
    (it) => it.product_id.toString() === product_id.toString(),
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (product.stock < newQuantity) {
      throw createError("Not enough stock available", 400);
    }
    existingItem.quantity = newQuantity;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product_id,
      quantity,
      price: product.price,
    });
  }

  recalculateCartTotals(cart);
  await cart.save();
  return cart;
};

export const getCart = async (userId) => {
  let cart = await Cart.findOne({ user_id: userId }).populate({
    path: "items.product_id",
    select: "name slug price image stock brand",
  });

  if (!cart) {
    cart = await Cart.create({
      user_id: userId,
      items: [],
    });
  }

  return cart;
};

export const updateCartItem = async (userId, productId, quantity) => {
  const product = await Product.findById(productId);

  if (!product) throw createError("Product not found", 404);

  if (product.stock < quantity) {
    throw createError("Not enough stock available", 400);
  }

  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) throw createError("Cart not found", 404);

  const item = cart.items.find(
    (cartItem) => cartItem.product_id.toString() === productId.toString(),
  );

  if (!item) throw createError("Product not found in cart", 404);

  item.quantity = quantity;
  item.price = product.price;

  recalculateCartTotals(cart);
  await cart.save();
  return cart;
};

export const removeCartItem = async (userId, productId) => {
  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) throw createError("Cart not found", 404);

  const itemExists = cart.items.some(
    (item) => item.product_id.toString() === productId.toString(),
  );

  if (!itemExists) throw createError("Product not found in cart", 404);

  cart.items = cart.items.filter(
    (item) => item.product_id.toString() !== productId.toString(),
  );

  recalculateCartTotals(cart);
  await cart.save();
  return cart;
};

export const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) {
    throw createError("Cart not found", 404);
  }

  cart.items = [];
  recalculateCartTotals(cart);
  await cart.save();
  return cart;
};
