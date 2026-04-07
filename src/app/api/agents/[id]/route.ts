import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Agent from "@/models/Agent";
import Chat from "@/models/Chat";
import mongoose from "mongoose";

type Params = { params: { id: string } };

/**
 * GET /api/agents/[id]
 * Returns a single agent. Current user must be the creator OR the agent must be public.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
    }

    const agent = await Agent.findById(id).populate(
      "creatorId",
      "firstName lastName imageUrl email"
    );

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const isOwner = agent.creatorId._id.toString() === user._id.toString();
    if (!agent.isPublic && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ agent });
  } catch (err: any) {
    console.error("[GET /api/agents/[id]]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * PATCH /api/agents/[id]
 * Update an agent. Only the creator can update.
 *
 * Body (all optional): { name, description, systemPrompt, modelPreference, isPublic }
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
    }

    const agent = await Agent.findById(id);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (agent.creatorId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const allowedFields = [
      "name",
      "description",
      "systemPrompt",
      "modelPreference",
      "isPublic",
    ];
    const updates: Record<string, any> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] =
          typeof body[field] === "string" ? body[field].trim() : body[field];
      }
    }

    const updated = await Agent.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    );

    return NextResponse.json({ agent: updated });
  } catch (err: any) {
    console.error("[PATCH /api/agents/[id]]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/agents/[id]
 * Delete an agent and all its associated chats. Only the creator can delete.
 */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const { user, error } = await getCurrentUser();
  if (error) return error;

  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
    }

    const agent = await Agent.findById(id);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (agent.creatorId.toString() !== user._id.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete all chats associated with this agent
    await Chat.deleteMany({ agentId: id });

    await Agent.findByIdAndDelete(id);

    return NextResponse.json({ message: "Agent deleted successfully" });
  } catch (err: any) {
    console.error("[DELETE /api/agents/[id]]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
