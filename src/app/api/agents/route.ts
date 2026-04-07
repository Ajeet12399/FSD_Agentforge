import { NextRequest, NextResponse } from "next/server";
import { getCurrentMongoUser } from "@/lib/auth";
import { getAgentById, updateAgent, deleteAgent } from "@/actions/agent.actions";
import { AgentUpdateSchema } from "@/lib/schema";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const agent = await getAgentById(id);

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    return NextResponse.json({ agent });
  } catch {
    return NextResponse.json({ error: "Failed to fetch agent" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentMongoUser();
    const { id } = await params;
    const body = await req.json();
    const parsed = AgentUpdateSchema.parse(body);

    const agent = await updateAgent(id, user._id.toString(), parsed);

    if (!agent) {
      return NextResponse.json({ error: "Agent not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ agent });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update agent" },
      { status: 400 }
    );
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentMongoUser();
    const { id } = await params;

    const agent = await deleteAgent(id, user._id.toString());

    if (!agent) {
      return NextResponse.json({ error: "Agent not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete agent" }, { status: 500 });
  }
}