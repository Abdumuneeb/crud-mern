import mongoose from "mongoose";
import Order from "./order.model.js";
import { Cart } from "../cart/cart.model.js";
import Product from "../products/product.model.js";

const generateOrderNumber = () => {
  const timeStamp = Date.now();
  const random = Math.floor(1000 + Math.random() * 9000);

  return `ORD-${timeStamp}-${random}`;
};

export const createOrder = async (userId, payload) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const cart = await Cart.findOne({ user_id: userId })
      .populate({
        path: "items.product_id",
        select: "name image brand price stock",
      })
      .session(session);

    if (!cart || cart.items.length === 0) throw Error("cart is empty");
    const orderItems = [];
    let subTotal = 0;
    for (const item of cart.items) {
      const product = item.product_id;

      if (!product) throw Error("Product not found");

      if (product.stock < item.quantity)
        throw Error(`${product.name} does not have enough stock`);

      const itemsTotal = product.price * item.quantity;

      orderItems.push({
        product_id: product._id,
        name: product.name,
        image: product.image,
        brand: product.brand,
        quantity: item.quantity,
        price: product.price,
        totalPrice: itemsTotal,
      });

      subTotal += itemsTotal;

      await Product.findByIdAndUpdate(
        product._id,
        {
          $inc: {
            stock: -item.quantity,
          },
        },
        { session },
      );
    }
    const shippingFee = subTotal >= 5000 ? 0 : 250;
    const tax = 0;
    const discount = 0;
    const totalAmount = subTotal + shippingFee + tax - discount;

    const orderPayload = {
      user_id: userId,
      orderNumber: generateOrderNumber(),
      items: orderItems,
      shippingAddress: payload.shippingAddress,
      paymentMethod: payload.paymentMethod,
      paymentStatus: "pending",
      orderStatus: "pending",
      subtotal: subTotal,
      shippingFee,
      tax,
      discount,
      totalAmount,
    };

    const [order] = await Order.create([orderPayload], { session });
    cart.items = [];
    await cart.save({ session });

    await session.commitTransaction();
    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getMyOrders = async (userId) => {
  const orders = await Order.find({ user_id: userId }).sort({
    createdAt: -1,
  });

  return orders;
};

export const getOrderById = async (userId, orderId, userRole) => {
  const query = {
    _id: orderId,
  };

  if (!["admin", "super-admin"].includes(userRole)) query.user_id = userId;

  const order = await Order.findOne(query).populate({
    path: "user_id",
    select: "name email phone",
  });

  if (!order) throw new Error("order not found");

  return order;
};

export const getAllOrders = async () => {
  const orders = await Order.find()
    .populate({
      path: "user_id",
      select: "name email phone",
    })
    .sort({ createdAt: -1 });
  return orders;
};

export const updateOrderStatus = async (orderId, orderStatus) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.orderStatus === "cancelled") {
    throw new Error("Cancelled order cannot be updated");
  }

  order.orderStatus = orderStatus;

  if (orderStatus === "delivered") {
    order.deliveredAt = new Date();

    if (order.paymentMethod === "COD") {
      order.paymentStatus = "paid";
    }
  }

  if (orderStatus === "cancelled") {
    order.cancelledAt = new Date();
  }

  await order.save();

  return order;
};

export const cancelMyOrder = async (userId, orderId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findOne({
      _id: orderId,
      user_id: userId,
    }).session(session);

    if (!order) {
      throw new Error("Order not found");
    }

    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      throw new Error("Order cannot be cancelled now");
    }

    order.orderStatus = "cancelled";
    order.cancelledAt = new Date();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product_id,
        {
          $inc: {
            stock: item.quantity,
          },
        },
        { session },
      );
    }

    await order.save({ session });

    await session.commitTransaction();

    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};
