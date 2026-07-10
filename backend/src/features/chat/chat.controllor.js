import {
  createConversationService,
  getMyConversationsService,
  getAllConversationsService,
  getMessagesService,
  sendMessageService,
  markConversationSeenService,
  markConversationDeliveredService,
  getUnreadCountService,
  closeConversationService,
} from "./chat.service.js";

export const createConversationController = async (req, res) => {
  try {
    const conversation = await createConversationService(
      req.user._id,
      req.body,
    );

    res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: conversation,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyConversationsController = async (req, res) => {
  try {
    const conversations = await getMyConversationsService(req.user._id);

    res.status(200).json({
      success: true,
      message: "My conversations fetched successfully",
      total: conversations.length,
      data: conversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllConversationsController = async (req, res) => {
  try {
    const conversations = await getAllConversationsService();

    res.status(200).json({
      success: true,
      message: "All conversations fetched successfully",
      total: conversations.length,
      data: conversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMessagesController = async (req, res) => {
  try {
    const messages = await getMessagesService(
      req.params.conversationId,
      req.user,
    );

    res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      total: messages.length,
      data: messages,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const sendMessageController = async (req, res) => {
  try {
    const result = await sendMessageService({
      conversationId: req.params.conversationId,
      sender: req.user,
      text: req.body.text,
      files: req.files,
    });

    const io = req.app.get("io");

    // Send message to everyone inside this conversation room
    io.to(`conversation:${req.params.conversationId}`).emit(
      "message:new",
      result.message,
    );

    // Send notification to admins when user sends message
    if (req.user.role !== "admin") {
      io.to("admins").emit("notification:new", {
        type: "new_message",
        conversationId: req.params.conversationId,
        message: result.message,
      });
    }

    // Send notification to specific user when admin replies
    if (req.user.role === "admin") {
      io.to(`user:${result.conversation.user_id.toString()}`).emit(
        "notification:new",
        {
          type: "admin_reply",
          conversationId: req.params.conversationId,
          message: result.message,
        },
      );
    }

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const markSeenController = async (req, res) => {
  try {
    const result = await markConversationSeenService(
      req.params.conversationId,
      req.user,
    );

    const io = req.app.get("io");

    io.to(`conversation:${req.params.conversationId}`).emit("message:seen", {
      conversationId: req.params.conversationId,
      seenBy: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: "Conversation marked as seen",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const markDeliveredController = async (req, res) => {
  try {
    const result = await markConversationDeliveredService(
      req.params.conversationId,
      req.user,
    );

    const io = req.app.get("io");

    io.to(`conversation:${req.params.conversationId}`).emit(
      "message:delivered",
      {
        conversationId: req.params.conversationId,
        deliveredTo: req.user._id,
      },
    );

    res.status(200).json({
      success: true,
      message: "Conversation marked as delivered",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUnreadCountController = async (req, res) => {
  try {
    const result = await getUnreadCountService(req.user);

    res.status(200).json({
      success: true,
      message: "Unread count fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const closeConversationController = async (req, res) => {
  try {
    const conversation = await closeConversationService(
      req.params.conversationId,
    );

    const io = req.app.get("io");

    io.to(`conversation:${req.params.conversationId}`).emit(
      "conversation:closed",
      conversation,
    );

    res.status(200).json({
      success: true,
      message: "Conversation closed successfully",
      data: conversation,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
