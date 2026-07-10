import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    // The customer/user who started this chat
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Admin/support person assigned to this chat
    // It can be null initially. Any admin can reply later.
    assigned_admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Optional order reference if user is asking about specific order
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },

    subject: {
      type: String,
      trim: true,
      default: "Support Chat",
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },

    // Last message preview for chat list
    lastMessage: {
      type: String,
      default: "",
    },

    // Who sent the last message
    lastMessageBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Used for sorting latest chats first
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },

    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

conversationSchema.index(
  { user_id: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "open" },
  },
);

export default mongoose.model("Conversation", conversationSchema);
