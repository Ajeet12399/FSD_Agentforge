import  connectToDatabase  from "@/lib/mongodb";
import Agent from "@/models/Agent";
import { AgentCreateInput, AgentUpdateInput } from "@/lib/schema";

export async function createAgent(userId: string, input: AgentCreateInput) {
  await connectToDatabase();

  const agent = await Agent.create({
    ...input,
    creatorId: userId,
  });

  return agent;
}

export async function getMyAgents(userId: string) {
  await connectToDatabase();

  return Agent.find({ creatorId: userId }).sort({ createdAt: -1 });
}

export async function getAgentById(agentId: string) {
  await connectToDatabase();

  return Agent.findById(agentId);
}

export async function updateAgent(agentId: string, userId: string, input: AgentUpdateInput) {
  await connectToDatabase();

  const agent = await Agent.findOneAndUpdate(
    { _id: agentId, creatorId: userId },
    input,
    { new: true }
  );

  return agent;
}

export async function deleteAgent(agentId: string, userId: string) {
  await connectToDatabase();

  const agent = await Agent.findOneAndDelete({
    _id: agentId,
    creatorId: userId,
  });

  return agent;
}