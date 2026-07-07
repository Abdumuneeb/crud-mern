import cors from "cors";
import express from "express";
import productRoutes from "./features/products/product.route.js";
import categoryRoutes from "./features/category/category.route.js";
import userRoutes from "./features/user/user.routes.js";
import cartRoutes from "./features/cart/cart.routes.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" });
});

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/cart", cartRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
