import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { GEMINI_API_KEY, GEMINI_MODEL } from "../config";
import { logger } from "../utils/logger";
import { IMessage } from "../interfaces/conversation.interface";
import { ConversationService } from "./conversation.service";

// Get API key and clean it
function getApiKey(): string {
  const key = GEMINI_API_KEY;
  if (key && key.startsWith('"') && key.endsWith('"')) {
    return key.slice(1, -1);
  }
  return key || "";
}

function getModelName(): string {
  return GEMINI_MODEL || "gemini-1.5-flash";
}

const CHAT_SYSTEM_INSTRUCTION = `You are a helpful, knowledgeable AI assistant. You provide clear, concise, and accurate responses. 
- Be friendly and professional
- Provide detailed explanations when needed
- Use code blocks for code examples
- Format your responses clearly with proper markdown
- If you don't know something, admit it rather than guessing`;

/**
 * Generate AI chat response using conversation history
 */
export async function generateChatResponse(
  messages: IMessage[],
  userId: string
): Promise<string> {
  try {
    const apiKey = getApiKey();
    if (!apiKey || apiKey.trim() === "") {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    // Build conversation history for context
    const conversationHistory = messages
      .slice(-10) // Last 10 messages for context
      .map((msg) => {
        if (msg.role === "user") {
          return `User: ${msg.content}`;
        } else {
          return `Assistant: ${msg.content}`;
        }
      })
      .join("\n\n");

    const currentUserMessage = messages[messages.length - 1]?.content || "";
    const prompt = conversationHistory
      ? `${conversationHistory}\n\nUser: ${currentUserMessage}\n\nAssistant:`
      : currentUserMessage;

    const model = google(getModelName(), {
      apiKey: apiKey,
    });

    const result = await streamText({
      model,
      prompt,
      system: CHAT_SYSTEM_INSTRUCTION,
      temperature: 0.7,
      maxTokens: 2048,
    });

    // Collect the full response
    let fullResponse = "";
    for await (const chunk of result.textStream) {
      fullResponse += chunk;
    }

    return fullResponse;
  } catch (error: any) {
    logger.error({ error }, "Failed to generate chat response");
    throw new Error(`Failed to generate AI response: ${error.message}`);
  }
}

/**
 * Stream AI chat response
 */
export async function* streamChatResponse(
  messages: IMessage[],
  userId: string
): AsyncGenerator<string, void, unknown> {
  try {
    const apiKey = getApiKey();
    if (!apiKey || apiKey.trim() === "") {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    // Build conversation history for context
    const conversationHistory = messages
      .slice(-10) // Last 10 messages for context
      .map((msg) => {
        if (msg.role === "user") {
          return `User: ${msg.content}`;
        } else {
          return `Assistant: ${msg.content}`;
        }
      })
      .join("\n\n");

    const currentUserMessage = messages[messages.length - 1]?.content || "";
    const prompt = conversationHistory
      ? `${conversationHistory}\n\nUser: ${currentUserMessage}\n\nAssistant:`
      : currentUserMessage;

    const model = google(getModelName(), {
      apiKey: apiKey,
    });

    const result = await streamText({
      model,
      prompt,
      system: CHAT_SYSTEM_INSTRUCTION,
      temperature: 0.7,
      maxTokens: 2048,
    });

    for await (const chunk of result.textStream) {
      yield chunk;
    }
  } catch (error: any) {
    logger.error({ error }, "Failed to stream chat response");
    throw new Error(`Failed to stream AI response: ${error.message}`);
  }
}
