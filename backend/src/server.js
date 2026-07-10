// import dotenv from "dotenv";
// import app from "./app.js";
// import { connectDB } from "./config/db.js";

// dotenv.config();
// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
//     await connectDB();
//     app.listen(PORT, () => {
//       console.log(`Server is running on port ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Error starting server:", error);
//     process.exit(1);
//   }
// };

// startServer();

import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { setupChatSocket } from "./features/chat/chat.socket.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Create normal HTTP server from Express app
const server = http.createServer(app);

// Create Socket.IO server on top of HTTP server
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// Make io available inside controllers using req.app.get("io")
app.set("io", io);

// Register all socket events
setupChatSocket(io);

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

startServer();
