import * as orderServices from "./order.service.js";

export const createOrder = async (req, res) => {
  try {
    const order = await orderServices.createOrder(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await orderServices.getMyOrders(req.user._id);

    res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      total: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await orderServices.getOrderById(
      req.user._id,
      req.params.id,
      req.user.role,
    );

    res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: order,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await orderServices.getAllOrders();

    res.status(200).json({
      success: true,
      message: "All orders fetched successfully",
      total: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await orderServices.updateOrderStatus(
      req.params.id,
      req.body.orderStatus,
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const cancelMyOrder = async (req, res) => {
  try {
    const order = await orderServices.cancelMyOrder(
      req.user._id,
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
