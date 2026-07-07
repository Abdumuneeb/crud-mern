import { Cart } from "./cart.model.js";
import Product from "../products/product.model.js";

export const addToCart = async (userId, payload) => {
  const { product_id, quantity } = payload;

  const product = await Product.findById(product_id);
  if (!product) {
    throw new Error("Product not found");
  }

  if (product.stock < quantity) throw new Error("Not enough stock available");

  let cart = await Cart.findOne({ user_id: userId });

  if (!cart) {
    cart = await Cart.create({
      user_id: userId,
      items: [
        {
          product_id,
          quantity,
          price: product.price,
        },
      ],
    });
    return cart;
  }

  const existingItem = cart.items.find(
    (it) => it.product_id.toString() === product_id,
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (product.stock < newQuantity)
      throw new Error("Not enough stock available");
    existingItem.quantity = newQuantity;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product_id,
      quantity,
      price: product.price,
    });
  }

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

  if (!product) throw new Error("Product not found");

  if (product.stock < quantity) throw new Error("Not enough stock available");

  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) throw new Error("Cart not found");

  const item = cart.items.find(
    (cartItem) => cartItem.product_id.toString() === productId,
  );

  if (!item) throw new Error("Product not found in cart");

  item.quantity = quantity;
  item.price = product.price;

  await cart.save();
  return cart;
};

export const removeCartItem = async (userId, productId) => {
  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) throw new Error("Cart not found");

  cart.items = cart.items.filter(
    (item) => item.product_id.toString() !== productId,
  );

  await cart.save();
  return cart;
};

export const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user_id: userId });

  if (!cart) {
    throw new Error("Cart not found");
  }

  cart.items = [];
  await cart.save();
  return cart;
};
