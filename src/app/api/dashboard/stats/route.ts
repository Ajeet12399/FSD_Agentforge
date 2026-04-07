import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Agent from "@/models/Agent";
import Chat from "@/models/Chat";

/**
 * GET /api/dashboard/stats
 * Returns aggregated stats for the current user's dashboard:
 *   - totalAgents: number of agents owned by user
 *   - totalMessages: total messages across all chats by user
 *   - totalChats: total chat sessions
 *   - publicAgents: number of public agents owned by user
 */
export async function GET() {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();

    // Count user's agents
    const totalAgents = await Agent.countDocuments({ creatorId: user._id });
    const publicAgents = await Agent.countDocuments({
      creatorId: user._id,
      isPublic: true,
    });

    // Aggregate message + chat stats
    const chatStats = await Chat.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalChats: { $sum: 1 },
          totalMessages: { $sum: { $size: "$messages" } },
        },
      },
    ]);

    const stats = chatStats[0] ?? { totalChats: 0, totalMessages: 0 };

    // Recent chat sessions (last 5)
    const recentChats = await Chat.find({ userId: user._id })
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate("agentId", "name description")
      .select("agentId messages updatedAt createdAt");

    const recentActivity = recentChats.map((c) => ({
      chatId: c._id,
      agent: c.agentId,
      messageCount: c.messages.length,
      lastMessageAt: c.updatedAt,
      preview:
        c.messages[c.messages.length - 1]?.content?.slice(0, 100) ?? "",
    }));

    return NextResponse.json({
      totalAgents,
      publicAgents,
      totalChats: stats.totalChats,
      totalMessages: stats.totalMessages,
      recentActivity,
    });
  } catch (err: any) {
    console.error("[GET /api/dashboard/stats]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
