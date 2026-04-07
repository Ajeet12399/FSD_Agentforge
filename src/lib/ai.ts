import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export function streamAgentResponse(params: {
  model: string;
  systemPrompt: string;
  messages: ChatMessage[];
}) {
  const { model, systemPrompt, messages } = params;

  return streamText({
    model: openai(model),
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });
}