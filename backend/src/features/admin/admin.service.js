import Category from "../category/category.model.js";
import Order from "../order/order.model.js";
import Product from "../products/product.model.js";
import { User } from "../user/user.model.js";

export const getUsers = async () =>
  User.find().select("-password").sort({ createdAt: -1 });

export const getCategories = async () => Category.find().sort({ createdAt: -1 });

export const getProducts = async () =>
  Product.find().populate("category").sort({ createdAt: -1 });

export const createUser = async (payload, actorRole) => {
  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    const error = new Error("A user with this email already exists.");
    error.statusCode = 400;
    throw error;
  }

  const role = actorRole === "super-admin" ? payload.role : "user";
  return User.create({ ...payload, role });
};

export const updateUser = async (userId, payload, actor) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (String(user._id) === String(actor._id) && payload.isActive === false) {
    const error = new Error("You cannot disable your own account.");
    error.statusCode = 400;
    throw error;
  }

  if (["admin", "super-admin"].includes(user.role) && actor.role !== "super-admin") {
    const error = new Error("Only a super-admin can update this account.");
    error.statusCode = 403;
    throw error;
  }

  const updates = { ...payload };
  if (actor.role !== "super-admin") delete updates.role;
  if (String(user._id) === String(actor._id)) delete updates.role;

  Object.assign(user, updates);
  return user.save();
};

export const getAnalytics = async () => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    activeUsers,
    totalProducts,
    lowStockProducts,
    totalCategories,
    totalOrders,
    revenueResult,
    salesByMonth,
    ordersByStatus,
    productsByCategory,
    recentOrders,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "user", isActive: true }),
    Product.countDocuments(),
    Product.countDocuments({ stock: { $lte: 5 } }),
    Category.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          orderStatus: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, name: { $ifNull: ["$category.name", "Uncategorized"] }, count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Order.find()
      .populate("user_id", "name email")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  return {
    summary: {
      totalUsers,
      activeUsers,
      totalProducts,
      lowStockProducts,
      totalCategories,
      totalOrders,
      revenue: revenueResult[0]?.total ?? 0,
    },
    salesByMonth,
    ordersByStatus,
    productsByCategory,
    recentOrders,
  };
};
