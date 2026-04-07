import { NextRequest, NextResponse } from "next/server";
import { getCurrentMongoUser } from "@/lib/auth";
import { MessageSchema } from "@/lib/schema";
import {
  appendAssistantMessage,
  appendUserMessage,
} from "@/actions/chat.actions";
import { streamAgentResponse } from "@/lib/ai";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentMongoUser();
    const { id: chatId } = await params;
    const body = await req.json();
    const parsed = MessageSchema.parse(body);

    const updatedChat = await appendUserMessage(
      chatId,
      user._id.toString(),
      parsed.content
    );

    if (!updatedChat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    const agent = updatedChat.agentId as any;

    const history = updatedChat.messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    const result = streamAgentResponse({
      model: agent.modelPreference || "gpt-4o-mini",
      systemPrompt: agent.systemPrompt,
      messages: history,
    });

    let finalText = "";

    return result.toTextStreamResponse({
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
      // @ts-ignore
      onFinish: async ({ text }) => {
        finalText = text;

        if (finalText?.trim()) {
          await appendAssistantMessage(
            chatId,
            user._id.toString(),
            finalText
          );
        }
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to send message" },
      { status: 400 }
    );
  }
}