import { NextRequest, NextResponse } from "next/server";
import { getCurrentMongoUser } from "@/lib/auth";
import { getChatById } from "@/actions/chat.actions";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentMongoUser();
    const { id } = await params;

    const chat = await getChatById(id, user._id.toString());

    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ chat });
  } catch {
    return NextResponse.json({ error: "Failed to fetch chat" }, { status: 500 });
  }
}