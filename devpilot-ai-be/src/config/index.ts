import { config } from "dotenv";
config({ path: `.env` });

// CREDENTIALS
export const CREDENTIALS = process.env.CREDENTIALS === "true";

// DESTRUCTURE ENVIRONMENT VARIABLES
export const {
  NODE_ENV,
  PORT,
  SECRET_KEY,
  LOG_LEVEL,
  LOG_DIR,

  // Database
  DATABASE_URL,
  MONGODB_URI,

  // AI/LLM
  GEMINI_API_KEY,
  GEMINI_MODEL,

  // GitHub
  GITHUB_TOKEN,

  // Vector Store (Qdrant)
  QDRANT_URL,
  QDRANT_API_KEY,

  // Embeddings (Optional)
  OPENAI_API_KEY,
  COHERE_API_KEY,

  // CORS
  ALLOWED_ORIGINS,

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,

  // GitHub OAuth
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  GITHUB_CALLBACK_URL,
} = process.env;
