import { errorHandler, notFound } from "./middleware/error.middleware.js";
import productRoutes from "./features/products/product.route.js";
import categoryRoutes from "./features/category/category.route.js";
import reviewRoutes from "./features/review/review.route.js";
import whishListRoutes from "./features/whishList/whishList.routes.js";
import orderRoutes from "./features/order/order.routes.js";
import userRoutes from "./features/user/user.routes.js";
import cartRoutes from "./features/cart/cart.routes.js";
import chatRoutes from "./features/chat/chat.routes.js";
import adminRoutes from "./features/admin/admin.routes.js";
import express from "express";
import cors from "cors";
import path from "path";

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
  }),
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" });
});

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", whishListRoutes);
app.use(
  "/uploads/chat",
  express.static(path.join(process.cwd(), "src/uploads/chat")),
);
app.use("/api/chats", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
