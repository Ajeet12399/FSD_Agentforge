import { z } from "zod";

export const objectIdSchema = z.string().min(1, "ID is required");

export const AgentCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(500).optional().default(""),
  systemPrompt: z.string().min(10, "System prompt is too short").max(5000),
  modelPreference: z
    .string()
    .min(1)
    .default("gpt-4o-mini"),
  isPublic: z.boolean().optional().default(false),
});

export const AgentUpdateSchema = AgentCreateSchema.partial();

export const ChatCreateSchema = z.object({
  agentId: objectIdSchema,
});

export const MessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(10000),
});

export type AgentCreateInput = z.infer<typeof AgentCreateSchema>;
export type AgentUpdateInput = z.infer<typeof AgentUpdateSchema>;
export type ChatCreateInput = z.infer<typeof ChatCreateSchema>;
export type MessageInput = z.infer<typeof MessageSchema>;