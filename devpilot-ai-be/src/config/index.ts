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
  GEMINI_PRIMARY_MODEL,
  GEMINI_SECONDARY_MODEL,
  GEMINI_TERTIARY_MODEL,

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

  // LLM Orchestrator
  MAX_CONCURRENT_REQUESTS,
  REQUEST_TIMEOUT_MS,
  QUEUE_MAX_SIZE,
  CIRCUIT_BREAKER_THRESHOLD,
  CIRCUIT_BREAKER_TIMEOUT_MS,
  ENABLE_ORCHESTRATOR,

  // Cache
  REDIS_URL,
  CACHE_TTL_ARCHITECTURE,
  CACHE_TTL_CODE,
  ENABLE_CACHE,
} = process.env;

// LLM Configuration with defaults
export const LLM_CONFIG = {
  primaryModel: GEMINI_PRIMARY_MODEL || "gemini-2.5-flash",
  secondaryModel: GEMINI_SECONDARY_MODEL || "gemini-1.5-flash",
  tertiaryModel: GEMINI_TERTIARY_MODEL || "gemini-2.5-flash",
  maxConcurrentRequests: parseInt(MAX_CONCURRENT_REQUESTS || "3", 10),
  requestTimeoutMs: parseInt(REQUEST_TIMEOUT_MS || "30000", 10),
  queueMaxSize: parseInt(QUEUE_MAX_SIZE || "100", 10),
  circuitBreakerThreshold: parseInt(CIRCUIT_BREAKER_THRESHOLD || "5", 10),
  circuitBreakerTimeoutMs: parseInt(CIRCUIT_BREAKER_TIMEOUT_MS || "60000", 10),
  enableOrchestrator: ENABLE_ORCHESTRATOR !== "false", // Default true
};

// Cache Configuration with defaults
export const CACHE_CONFIG = {
  redisUrl: REDIS_URL || "redis://localhost:6379",
  ttlArchitecture: parseInt(CACHE_TTL_ARCHITECTURE || "86400", 10), // 24 hours
  ttlCode: parseInt(CACHE_TTL_CODE || "3600", 10), // 1 hour
  enableCache: ENABLE_CACHE !== "false", // Default true
};
