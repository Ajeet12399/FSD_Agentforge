import { NextRequest, NextResponse } from "next/server";
import { getCurrentMongoUser } from "@/lib/auth";
import { ChatCreateSchema } from "@/lib/schema";
import { createChat, listChats } from "@/actions/chat.actions";

export async function GET() {
  try {
    const user = await getCurrentMongoUser();
    const chats = await listChats(user._id.toString());

    return NextResponse.json({ chats });
  } catch {
    return NextResponse.json({ error: "Failed to fetch chats" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentMongoUser();
    const body = await req.json();
    const parsed = ChatCreateSchema.parse(body);

    const chat = await createChat(user._id.toString(), parsed.agentId);

    return NextResponse.json({ chat }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to create chat" },
      { status: 400 }
    );
  }
}