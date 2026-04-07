import connectToDatabase from "@/lib/mongodb";
import Chat from "@/models/Chat";
import Agent from "@/models/Agent";

export async function createChat(userId: string, agentId: string) {
  await connectToDatabase();

  const chat = await Chat.create({
    userId,
    agentId,
    messages: [],
  });

  return chat;
}

export async function listChats(userId: string) {
  await connectToDatabase();

  return Chat.find({ userId })
    .populate("agentId")
    .sort({ updatedAt: -1 });
}

export async function getChatById(chatId: string, userId: string) {
  await connectToDatabase();

  return Chat.findOne({ _id: chatId, userId }).populate("agentId");
}

export async function appendUserMessage(chatId: string, userId: string, content: string) {
  await connectToDatabase();

  const chat = await Chat.findOneAndUpdate(
    { _id: chatId, userId },
    {
      $push: {
        messages: {
          role: "user",
          content,
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("agentId");

  return chat;
}

export async function appendAssistantMessage(chatId: string, userId: string, content: string) {
  await connectToDatabase();

  return Chat.findOneAndUpdate(
    { _id: chatId, userId },
    {
      $push: {
        messages: {
          role: "assistant",
          content,
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  );
}

export async function getChatWithAgent(chatId: string, userId: string) {
  await connectToDatabase();

  return Chat.findOne({ _id: chatId, userId }).populate("agentId");
}