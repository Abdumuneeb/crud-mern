import dotenv from "dotenv";
import mongoose from "mongoose";
import Conversation from "../src/features/chat/chat.model.js";

dotenv.config();

const closeDuplicateOpenConversations = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const duplicateGroups = await Conversation.aggregate([
    { $match: { status: "open" } },
    { $sort: { lastMessageAt: -1, updatedAt: -1, createdAt: -1 } },
    {
      $group: {
        _id: "$user_id",
        conversationIds: { $push: "$_id" },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]);

  let closedCount = 0;

  for (const group of duplicateGroups) {
    const [, ...duplicateIds] = group.conversationIds;

    if (!duplicateIds.length) continue;

    const result = await Conversation.updateMany(
      { _id: { $in: duplicateIds } },
      {
        $set: {
          status: "closed",
          closedAt: new Date(),
        },
      },
    );

    closedCount += result.modifiedCount;
  }

  await Conversation.syncIndexes();

  console.log(
    `Closed ${closedCount} duplicate open conversation(s) across ${duplicateGroups.length} user(s).`,
  );

  await mongoose.disconnect();
};

closeDuplicateOpenConversations().catch(async (error) => {
  console.error("Unable to clean duplicate chat conversations:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
