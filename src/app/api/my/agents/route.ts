import { NextResponse } from "next/server";
import { getCurrentMongoUser } from "@/lib/auth";
import { getMyAgents } from "@/actions/agent.actions";

export async function GET() {
  try {
    const user = await getCurrentMongoUser();
    const agents = await getMyAgents(user._id.toString());

    return NextResponse.json({ agents });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch my agents" }, { status: 500 });
  }
}