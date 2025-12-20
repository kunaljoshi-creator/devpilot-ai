import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "../utils/logger";
import { extractJSON, fixTruncatedJSON } from "../utils/safeJSON";
import { GEMINI_API_KEY, GEMINI_MODEL, LLM_CONFIG } from "../config";
import { LLMOrchestrator } from "./llm/llmOrchestrator.service";
import { RequestPriority } from "./llm/requestQueue.service";
import { ulid } from "ulid";

// Lazy initialization - get API key when needed (after dotenv.config() is called)
function getApiKey(): string {
  const key = GEMINI_API_KEY;
  // Remove quotes if present
  if (key && key.startsWith('"') && key.endsWith('"')) {
    return key.slice(1, -1);
  }
  return key || "";
}

function getGenAI(): GoogleGenerativeAI {
  const apiKey = getApiKey();
  if (!apiKey || apiKey.trim() === "") {
    logger.warn("GEMINI_API_KEY is not set. Please set it in your .env file");
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const client = new GoogleGenerativeAI(apiKey);
    if (!client) {
      throw new Error("Failed to initialize GoogleGenerativeAI client");
    }
    return client;
  } catch (error: any) {
    logger.error({ error }, "Failed to create GoogleGenerativeAI client");
    throw new Error(
      `Failed to initialize Gemini client: ${error.message || "Unknown error"}`
    );
  }
}

// Use gemini-2.5-flash as the default model
// Alternative models: 'gemini-1.5-flash', 'gemini-2.5-flash', 'gemini-2.0-flash-exp'
function getModelName(): string {
  return GEMINI_MODEL || "gemini-2.5-flash";
}

// Lazy initialization with error handling
let genAI: GoogleGenerativeAI | null = null;
function getGenAIClient(): GoogleGenerativeAI {
  if (!genAI) {
    genAI = getGenAI();
  }

  if (!genAI) {
    throw new Error(
      "GoogleGenerativeAI client is null. Check your GEMINI_API_KEY configuration."
    );
  }

  return genAI;
}

export const flash = {
  getGenerativeModel: (config?: any) => {
    const client = getGenAIClient();
    return client.getGenerativeModel({
      model: getModelName(),
      ...config,
    });
  },
};

/**
 * Check if error is retryable (503 Service Unavailable or overloaded)
 */
function isRetryableError(error: any): boolean {
  const errorMessage = error?.message || "";
  const status = error?.status || error?.response?.status;

  return (
    status === 503 ||
    errorMessage.includes("503") ||
    errorMessage.includes("Service Unavailable") ||
    errorMessage.includes("overloaded") ||
    errorMessage.includes("try again later")
  );
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry function with exponential backoff
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      // Only retry on retryable errors
      if (!isRetryableError(error) || attempt === maxRetries) {
        throw error;
      }

      // Calculate exponential backoff delay
      const delay = baseDelay * Math.pow(2, attempt);
      logger.warn(
        {
          attempt: attempt + 1,
          maxRetries,
          delay,
          error: error.message,
        },
        "Retrying LLM request after error"
      );

      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Generate text using Gemini with orchestrator (new method)
 */
export async function generateTextWithOrchestrator(
  prompt: string,
  systemInstruction?: string,
  temperature: number = 0.7,
  maxTokens: number = 8192,
  priority: RequestPriority = RequestPriority.NORMAL
): Promise<string> {
  const orchestrator = LLMOrchestrator.getInstance();
  const requestId = ulid();

  return orchestrator.generateText(
    requestId,
    prompt,
    systemInstruction,
    temperature,
    maxTokens,
    priority
  );
}

/**
 * Generate text using Gemini 2.5 Flash
 * Now with orchestrator integration (feature flag controlled)
 */
export async function generateText(
  prompt: string,
  systemInstruction?: string,
  temperature: number = 0.7,
  maxTokens: number = 8192
): Promise<string> {
  // Use orchestrator if enabled
  if (LLM_CONFIG.enableOrchestrator) {
    logger.debug("Using LLM orchestrator for request");
    return generateTextWithOrchestrator(
      prompt,
      systemInstruction,
      temperature,
      maxTokens,
      RequestPriority.NORMAL
    );
  }

  // Fallback to original implementation
  logger.debug("Using legacy LLM implementation");
  return retryWithBackoff(async () => {
    try {
      // Validate API key
      const apiKey = getApiKey();
      if (!apiKey || apiKey.trim() === "") {
        throw new Error(
          "GEMINI_API_KEY is not configured. Please set it in your .env file. Get your API key from https://makersuite.google.com/app/apikey"
        );
      }

      const generationConfig = {
        temperature,
        maxOutputTokens: maxTokens,
      };

      const modelConfig: any = {
        model: getModelName(),
      };

      if (systemInstruction) {
        modelConfig.systemInstruction = systemInstruction;
      }

      const client = getGenAIClient();
      if (!client) {
        throw new Error("GoogleGenerativeAI client is null");
      }
      const model = client.getGenerativeModel(modelConfig);
      if (!model) {
        throw new Error("Failed to get generative model");
      }

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
      });

      const response = result.response;
      const text = response.text();

      logger.debug(
        { promptLength: prompt.length, responseLength: text.length },
        "Generated text"
      );
      return text;
    } catch (error: any) {
      logger.error(
        { error, prompt: prompt.substring(0, 100) },
        "Failed to generate text"
      );

      // Provide more helpful error messages
      if (
        error.message?.includes("403") ||
        error.message?.includes("API Key")
      ) {
        throw new Error(
          "Invalid or missing Gemini API key. Please check your GEMINI_API_KEY in .env file. Get your API key from https://makersuite.google.com/app/apikey"
        );
      }

      if (
        error.message?.includes("quota") ||
        error.message?.includes("rate limit")
      ) {
        throw new Error(
          "API quota exceeded or rate limited. Please try again later."
        );
      }

      throw new Error(
        `LLM generation failed: ${error.message || "Unknown error"}`
      );
    }
  });
}

/**
 * Generate structured JSON response
 */
export async function generateJSON<T>(
  prompt: string,
  schema?: any,
  systemInstruction?: string
): Promise<T> {
  try {
    // Validate API key
    const apiKey = getApiKey();
    if (!apiKey || apiKey.trim() === "") {
      throw new Error(
        "GEMINI_API_KEY is not configured. Please set it in your .env file."
      );
    }

    // Enhanced JSON instruction with explicit formatting requirements
    let jsonInstruction = "";
    if (schema) {
      jsonInstruction = `\n\nCRITICAL INSTRUCTIONS:
1. Respond with ONLY valid JSON - no markdown code blocks, no explanations, no text before or after
2. The JSON must match this schema: ${JSON.stringify(schema, null, 2)}
3. Use double quotes for all strings
4. Ensure proper JSON formatting (commas, brackets, etc.)
5. If generating an array, return it directly as a JSON array
6. Do NOT wrap the JSON in markdown code blocks or any other formatting`;
    } else {
      jsonInstruction =
        "\n\nCRITICAL: Respond with ONLY valid JSON. No markdown code blocks, no explanations, no text before or after the JSON.";
    }

    const fullPrompt = `${prompt}${jsonInstruction}`;

    const response = await generateText(
      fullPrompt,
      systemInstruction ||
        "You are a JSON generator. You ONLY return valid JSON. No explanations, no markdown, just pure JSON.",
      0.2 // Even lower temperature for more consistent JSON
    );

    // Try to extract JSON from response
    let json = extractJSON(response);

    if (!json) {
      // Remove markdown code blocks if present
      let cleaned = response.trim();
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
      cleaned = cleaned.replace(/```\s*$/, "");
      cleaned = cleaned.trim();

      // Try parsing directly after cleaning
      try {
        json = JSON.parse(cleaned);
      } catch (parseError) {
        // Try to fix truncated JSON
        const fixed = fixTruncatedJSON(cleaned);

        if (fixed) {
          try {
            json = JSON.parse(fixed);
            logger.info(
              { originalLength: response.length, fixedLength: fixed.length },
              "Successfully fixed truncated JSON"
            );
          } catch {
            // Fixed JSON still invalid, continue to fallback
          }
        }

        if (!json) {
          // Log the actual response for debugging
          logger.warn(
            {
              response: response.substring(0, 500),
              responseLength: response.length,
              error:
                parseError instanceof Error
                  ? parseError.message
                  : "Unknown parse error",
            },
            "Failed to parse JSON, using fallback"
          );

          // Determine fallback based on schema or response content
          let fallback: any = {};
          if (schema?.type === "array") {
            fallback = [];
          } else if (response.trim().startsWith("[")) {
            // Response looks like an array
            fallback = [];
          }
          return fallback as T;
        }
      }
    }

    // Validate that arrays are actually arrays
    if (schema?.type === "array" && !Array.isArray(json)) {
      logger.warn("Expected array but got object, returning empty array");
      return [] as T;
    }

    return json as T;
  } catch (error: any) {
    logger.error({ error }, "Failed to generate JSON");
    // Re-throw with original error message if it's already a helpful message
    if (
      error.message?.includes("API key") ||
      error.message?.includes("GEMINI_API_KEY")
    ) {
      throw error;
    }
    throw new Error(
      `JSON generation failed: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Stream text generation
 */
export async function* streamText(
  prompt: string,
  systemInstruction?: string,
  temperature: number = 0.7
): AsyncGenerator<string, void, unknown> {
  try {
    // For streaming, we can't easily retry, so we'll try once and let the caller handle retries
    // Validate API key
    const apiKey = getApiKey();
    if (!apiKey || apiKey.trim() === "") {
      throw new Error(
        "GEMINI_API_KEY is not configured. Please set it in your .env file."
      );
    }

    const modelConfig: any = {
      model: getModelName(),
    };

    if (systemInstruction) {
      modelConfig.systemInstruction = systemInstruction;
    }

    const client = getGenAIClient();
    if (!client) {
      throw new Error("GoogleGenerativeAI client is null");
    }
    const model = client.getGenerativeModel(modelConfig);
    if (!model) {
      throw new Error("Failed to get generative model");
    }

    const result = await model.generateContentStream({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature },
    });

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        yield chunkText;
      }
    }
  } catch (error: any) {
    logger.error({ error }, "Failed to stream text");

    // Check if it's a retryable error
    if (isRetryableError(error)) {
      throw new Error(
        `Streaming failed: ${error.message}. The service is temporarily unavailable. Please try again.`
      );
    }

    throw new Error(`Streaming failed: ${error.message}`);
  }
}

/**
 * Generate embeddings (using fallback for now since Gemini doesn't have dedicated embeddings)
 * For production, consider using OpenAI embeddings or another service
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // Use the embeddings utility which handles fallback properly
  const { generateEmbedding: genEmbedding } = await import(
    "../utils/embeddings"
  );
  return genEmbedding(text);
}
