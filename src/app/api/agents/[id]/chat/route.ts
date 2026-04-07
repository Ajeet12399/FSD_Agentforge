import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Agent from "@/models/Agent";
import Chat from "@/models/Chat";
import mongoose from "mongoose";

type Params = { params: { id: string } };

/**
 * GET /api/agents/[id]/chat
 * Returns existing chat sessions for this agent + user, or creates a new one.
 *
 * Query params:
 *   ?chatId=<id>   → fetch a specific chat session
 *   (default)      → list all chat sessions for this agent + user
 */
export async function GET(req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id: agentId } = await params;

    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get("chatId");

    if (chatId) {
      if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return NextResponse.json({ error: "Invalid chat ID" }, { status: 400 });
      }

      const chat = await Chat.findOne({
        _id: chatId,
        agentId,
        userId: user._id,
      });

      if (!chat) {
        return NextResponse.json({ error: "Chat not found" }, { status: 404 });
      }

      return NextResponse.json({ chat });
    }

    // List all chat sessions for this user + agent
    const chats = await Chat.find({ agentId, userId: user._id })
      .select("_id createdAt updatedAt messages")
      .sort({ updatedAt: -1 });

    // Return summary (first user message as "title", message count, last updated)
    const chatSummaries = chats.map((c) => ({
      _id: c._id,
      messageCount: c.messages.length,
      lastMessage: c.messages[c.messages.length - 1] ?? null,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    return NextResponse.json({ chats: chatSummaries });
  } catch (err: any) {
    console.error("[GET /api/agents/[id]/chat]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/agents/[id]/chat
 * Send a message to an agent and receive a streaming AI response.
 *
 * Body: { message: string, chatId?: string }
 *
 * If chatId is provided, the message is appended to that existing session.
 * Otherwise a new chat session is created.
 *
 * Response: text/event-stream (SSE) with the AI reply chunks.
 * Final event: { type: "done", chatId, messageId }
 */
export async function POST(req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id: agentId } = await params;

    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
    }

    const body = await req.json();
    const { message, chatId } = body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Verify agent exists and user has access
    const agent = await Agent.findById(agentId);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const isOwner = agent.creatorId.toString() === user._id.toString();
    if (!agent.isPublic && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get or create chat session
    let chat;
    if (chatId && mongoose.Types.ObjectId.isValid(chatId)) {
      chat = await Chat.findOne({ _id: chatId, agentId, userId: user._id });
      if (!chat) {
        return NextResponse.json(
          { error: "Chat session not found" },
          { status: 404 }
        );
      }
    } else {
      chat = await Chat.create({
        agentId,
        userId: user._id,
        messages: [],
      });
    }

    // Append user message to DB
    chat.messages.push({
      role: "user",
      content: message.trim(),
      createdAt: new Date(),
    });
    await chat.save();

    // Build messages array for Anthropic API
    // Include conversation history (last 20 messages to stay within context)
    const historyMessages = chat.messages
      .slice(-21, -1) // all saved messages excluding the one we just added
      .filter((m: any) => m.role === "user" || m.role === "assistant")
      .map((m: any) => ({ role: m.role, content: m.content }));

    const apiMessages = [
      ...historyMessages,
      { role: "user", content: message.trim() },
    ];

    // Stream response using Anthropic API
    const anthropicResponse = await fetch(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
          "anthropic-version": "2023-06-01",
          "anthropic-beta": "messages-2023-12-15",
        },
        body: JSON.stringify({
          model:
            agent.modelPreference === "gpt-4o"
              ? "claude-sonnet-4-20250514"
              : agent.modelPreference ?? "claude-sonnet-4-20250514",
          max_tokens: 2048,
          system: agent.systemPrompt,
          messages: apiMessages,
          stream: true,
        }),
      }
    );

    if (!anthropicResponse.ok) {
      const errBody = await anthropicResponse.text();
      console.error("[Anthropic API error]", errBody);
      return NextResponse.json(
        { error: "AI service error. Please check your ANTHROPIC_API_KEY." },
        { status: 502 }
      );
    }

    // Create a streaming response back to the client
    const encoder = new TextEncoder();
    let assistantContent = "";

    const stream = new ReadableStream({
      async start(controller) {
        const reader = anthropicResponse.body!.getReader();
        const decoder = new TextDecoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);

                if (parsed.type === "content_block_delta") {
                  const text = parsed.delta?.text ?? "";
                  assistantContent += text;
                  // Send chunk to client as SSE
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({ type: "chunk", text })}\n\n`
                    )
                  );
                }

                if (parsed.type === "message_stop") {
                  // Save assistant response to DB
                  chat.messages.push({
                    role: "assistant",
                    content: assistantContent,
                    createdAt: new Date(),
                  });
                  await chat.save();

                  // Send done event with chatId so client can persist it
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: "done",
                        chatId: chat._id.toString(),
                      })}\n\n`
                    )
                  );
                }
              } catch {
                // skip malformed SSE lines
              }
            }
          }
        } catch (streamErr) {
          console.error("[Stream read error]", streamErr);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: any) {
    console.error("[POST /api/agents/[id]/chat]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/agents/[id]/chat
 * Delete a specific chat session.
 *
 * Query params: ?chatId=<id>
 */
export async function DELETE(req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id: agentId } = await params;
    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get("chatId");

    if (!chatId || !mongoose.Types.ObjectId.isValid(chatId)) {
      return NextResponse.json({ error: "chatId is required" }, { status: 400 });
    }

    const result = await Chat.findOneAndDelete({
      _id: chatId,
      agentId,
      userId: user._id,
    });

    if (!result) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Chat deleted" });
  } catch (err: any) {
    console.error("[DELETE /api/agents/[id]/chat]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
