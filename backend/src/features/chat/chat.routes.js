import express from "express";

import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validator.middleware.js";
import validateParams from "../../middleware/validateParams.middleware.js";
import { chatUpload } from "../../middleware/upload.middleware.js";

import {
  createConversationValidation,
  sendMessageValidation,
  mongoIdParamValidation,
} from "./chat.validation.js";

import {
  createConversationController,
  getMyConversationsController,
  getAllConversationsController,
  getMessagesController,
  sendMessageController,
  markSeenController,
  markDeliveredController,
  getUnreadCountController,
  closeConversationController,
} from "./chat.controllor.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  validate(createConversationValidation),
  createConversationController,
);

router.get("/my", getMyConversationsController);

router.get(
  "/admin/all",
  authorizeRoles("admin", "super-admin"),
  getAllConversationsController,
);

router.get("/unread-count", getUnreadCountController);

router.get(
  "/:conversationId/messages",
  validateParams(mongoIdParamValidation),
  getMessagesController,
);

router.post(
  "/:conversationId/messages",
  validateParams(mongoIdParamValidation),
  chatUpload.array("attachments", 3),
  validate(sendMessageValidation),
  sendMessageController,
);

router.put(
  "/:conversationId/seen",
  validateParams(mongoIdParamValidation),
  markSeenController,
);

router.put(
  "/:conversationId/delivered",
  validateParams(mongoIdParamValidation),
  markDeliveredController,
);

router.put(
  "/:conversationId/close",
  authorizeRoles("admin", "super-admin"),
  validateParams(mongoIdParamValidation),
  closeConversationController,
);

export default router;
