import Conversation from "./chat.model.js";
import Message from "./message.model.js";

const buildAttachments = (files = []) => {
  return files.map((file) => {
    const isPdf = file.mimetype === "application/pdf";

    return {
      url: `/uploads/chat/${file.filename}`,
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      type: isPdf ? "pdf" : "image",
    };
  });
};

const getMessageType = (text, attachments) => {
  if (text && attachments.length > 0) return "mixed";
  if (attachments.length > 0) return "file";
  return "text";
};

const collapseDuplicateOpenConversations = (conversations) => {
  const openByUser = new Set();

  return conversations.filter((conversation) => {
    if (conversation.status !== "open") return true;

    const userId = conversation.user_id?._id || conversation.user_id;
    const key = userId.toString();

    if (openByUser.has(key)) return false;

    openByUser.add(key);
    return true;
  });
};

export const createConversationService = async (userId, payload) => {
  const { subject, order_id } = payload;

  // One active support thread per customer. Repeated "start chat" calls reuse it.
  try {
    return await Conversation.findOneAndUpdate(
      {
        user_id: userId,
        status: "open",
      },
      {
        $setOnInsert: {
          user_id: userId,
          subject: subject || "Support Chat",
          order_id: order_id || null,
          status: "open",
          lastMessageAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );
  } catch (error) {
    if (error.code === 11000) {
      return Conversation.findOne({
        user_id: userId,
        status: "open",
      });
    }

    throw error;
  }
};

export const getMyConversationsService = async (userId) => {
  const conversations = await Conversation.find({ user_id: userId })
    .populate({
      path: "assigned_admin_id",
      select: "name email role",
    })
    .sort({ lastMessageAt: -1 });

  return collapseDuplicateOpenConversations(conversations);
};

export const getAllConversationsService = async () => {
  const conversations = await Conversation.find()
    .populate({
      path: "user_id",
      select: "name email phone role",
    })
    .populate({
      path: "assigned_admin_id",
      select: "name email role",
    })
    .sort({ lastMessageAt: -1 });

  return collapseDuplicateOpenConversations(conversations);
};

export const getMessagesService = async (conversationId, user) => {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  // Normal user can only access his own conversation
  if (
    user.role !== "admin" &&
    conversation.user_id.toString() !== user._id.toString()
  ) {
    throw new Error("You are not allowed to view this conversation");
  }

  const messages = await Message.find({
    conversation_id: conversationId,
    isDeleted: false,
  })
    .populate({
      path: "sender_id",
      select: "name email role",
    })
    .sort({ createdAt: 1 });

  return messages;
};

export const sendMessageService = async ({
  conversationId,
  sender,
  text = "",
  files = [],
}) => {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  if (conversation.status === "closed") {
    throw new Error("Conversation is closed");
  }

  const isAdmin = sender.role === "admin";

  // User can only send message in his own conversation
  if (!isAdmin && conversation.user_id.toString() !== sender._id.toString()) {
    throw new Error("You are not allowed to send message in this conversation");
  }

  // First admin who replies becomes assigned admin
  if (isAdmin && !conversation.assigned_admin_id) {
    conversation.assigned_admin_id = sender._id;
  }

  const attachments = buildAttachments(files);

  if (!text && attachments.length === 0) {
    throw new Error("Message text or attachment is required");
  }

  const message = await Message.create({
    conversation_id: conversationId,
    sender_id: sender._id,
    senderRole: isAdmin ? "admin" : "user",
    text,
    attachments,
    messageType: getMessageType(text, attachments),
    status: "sent",
  });

  conversation.lastMessage =
    text || (attachments.length > 0 ? "Attachment" : "");

  conversation.lastMessageBy = sender._id;
  conversation.lastMessageAt = new Date();

  await conversation.save();

  const populatedMessage = await Message.findById(message._id).populate({
    path: "sender_id",
    select: "name email role",
  });

  return {
    conversation,
    message: populatedMessage,
  };
};

export const markConversationSeenService = async (conversationId, user) => {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  if (
    user.role !== "admin" &&
    conversation.user_id.toString() !== user._id.toString()
  ) {
    throw new Error("You are not allowed to update this conversation");
  }

  // Mark all messages from other side as read
  await Message.updateMany(
    {
      conversation_id: conversationId,
      sender_id: { $ne: user._id },
      status: { $ne: "read" },
    },
    {
      $set: {
        status: "read",
        readAt: new Date(),
      },
    },
  );

  return {
    conversationId,
    seenBy: user._id,
  };
};

export const markConversationDeliveredService = async (
  conversationId,
  user,
) => {
  await Message.updateMany(
    {
      conversation_id: conversationId,
      sender_id: { $ne: user._id },
      status: "sent",
    },
    {
      $set: {
        status: "delivered",
        deliveredAt: new Date(),
      },
    },
  );

  return {
    conversationId,
    deliveredTo: user._id,
  };
};

export const getUnreadCountService = async (user) => {
  const query = {
    sender_id: { $ne: user._id },
    status: { $ne: "read" },
  };

  if (user.role !== "admin") {
    const myConversations = await Conversation.find({
      user_id: user._id,
    }).select("_id");

    query.conversation_id = {
      $in: myConversations.map((conv) => conv._id),
    };
  }

  const unreadCount = await Message.countDocuments(query);

  return {
    unreadCount,
  };
};

export const closeConversationService = async (conversationId) => {
  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new Error("Conversation not found");
  }

  conversation.status = "closed";
  conversation.closedAt = new Date();

  await conversation.save();

  return conversation;
};
