import jwt from "jsonwebtoken";
import { User } from "../user/user.model.js";
import {
  markConversationDeliveredService,
  markConversationSeenService,
} from "./chat.service.js";

// This map stores online users in memory
// key = userId, value = socketId
const onlineUsers = new Map();

export const setupChatSocket = (io) => {
  // This middleware runs before socket connection is accepted
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Socket token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) {
        return next(new Error("User not authorized"));
      }

      // Attach logged-in user to socket
      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.user;

    // Save online user socket id
    onlineUsers.set(user._id.toString(), socket.id);

    // Every user gets personal room
    socket.join(`user:${user._id.toString()}`);

    // Admins also join admin room
    if (user.role === "admin") {
      socket.join("admins");
    }

    // Notify frontend that user connected
    io.emit("user:online", {
      userId: user._id,
    });

    // Join specific conversation room
    socket.on("conversation:join", async ({ conversationId }) => {
      socket.join(`conversation:${conversationId}`);

      // When user joins/open chat, messages are considered delivered
      await markConversationDeliveredService(conversationId, user);

      io.to(`conversation:${conversationId}`).emit("message:delivered", {
        conversationId,
        deliveredTo: user._id,
      });
    });

    // Typing event
    socket.on("typing:start", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:start", {
        conversationId,
        userId: user._id,
        name: user.name,
      });
    });

    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:stop", {
        conversationId,
        userId: user._id,
      });
    });

    // Seen event
    socket.on("message:seen", async ({ conversationId }) => {
      await markConversationSeenService(conversationId, user);

      io.to(`conversation:${conversationId}`).emit("message:seen", {
        conversationId,
        seenBy: user._id,
      });
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(user._id.toString());

      io.emit("user:offline", {
        userId: user._id,
      });
    });
  });
};
