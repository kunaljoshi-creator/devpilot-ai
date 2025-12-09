import { logger } from "./logger";
import { Chunk, Embedding } from "../interfaces";
import { Embeddings } from "@langchain/core/embeddings";
import { OPENAI_API_KEY, COHERE_API_KEY } from "../config";

/**
 * Get the embedding model using LangChain
 * Supports multiple embedding providers with fallback chain
 */
function getEmbeddingModel(): Embeddings | null {
  try {
    // Priority 1: Try OpenAI embeddings (if API key is available)
    // OpenAI embeddings are high quality and widely used
    const openaiKey = OPENAI_API_KEY;
    if (openaiKey && openaiKey.trim() !== "") {
      try {
        const { OpenAIEmbeddings } = require("@langchain/openai");
        const embeddings = new OpenAIEmbeddings({
          openAIApiKey: openaiKey,
          modelName: "text-embedding-3-small", // Cost-effective, good quality
        });
        logger.info("Using OpenAI embeddings");
        return embeddings;
      } catch (error: any) {
        logger.warn(
          { error: error.message },
          "Failed to initialize OpenAI embeddings"
        );
      }
    }

    // Priority 2: Try HuggingFace embeddings (free, no API key needed)
    // HuggingFace provides free embeddings via their inference API
    try {
      // Check if the required dependency is installed
      try {
        require.resolve("@huggingface/inference");
      } catch {
        throw new Error(
          "@huggingface/inference package not installed. Run: npm install @huggingface/inference"
        );
      }

      const {
        HuggingFaceInferenceEmbeddings,
      } = require("@langchain/community/embeddings/hf");
      const embeddings = new HuggingFaceInferenceEmbeddings({
        modelName: "sentence-transformers/all-MiniLM-L6-v2", // Free, fast, good quality
      });
      logger.info("Using HuggingFace embeddings (free)");
      return embeddings;
    } catch (error: any) {
      logger.warn(
        { error: error.message },
        "Failed to initialize HuggingFace embeddings"
      );
    }

    // Priority 3: Try Cohere embeddings (if API key is available)
    const cohereKey = COHERE_API_KEY;
    if (cohereKey && cohereKey.trim() !== "") {
      try {
        // Check if Cohere package is available
        try {
          require.resolve("@langchain/cohere");
        } catch {
          throw new Error("@langchain/cohere package not installed");
        }

        const { CohereEmbeddings } = require("@langchain/cohere");
        const embeddings = new CohereEmbeddings({
          apiKey: cohereKey,
        });
        logger.info("Using Cohere embeddings");
        return embeddings;
      } catch (error: any) {
        logger.warn(
          { error: error.message },
          "Failed to initialize Cohere embeddings"
        );
      }
    }

    return null;
  } catch (error: any) {
    logger.error(
      { error: error.message || error },
      "Failed to get embedding model"
    );
    return null;
  }
}

// Cache the embedding model
let cachedEmbeddingModel: Embeddings | null = null;
let embeddingProviderName: string = "fallback";

function getCachedEmbeddingModel(): Embeddings | null {
  if (!cachedEmbeddingModel) {
    cachedEmbeddingModel = getEmbeddingModel();
    if (cachedEmbeddingModel) {
      embeddingProviderName = cachedEmbeddingModel.constructor.name;
      logger.info(
        { provider: embeddingProviderName },
        "Embedding model initialized successfully"
      );
    } else {
      logger.warn(
        "No embedding model available, will use fallback hash-based embeddings"
      );
      embeddingProviderName = "fallback";
    }
  }
  return cachedEmbeddingModel;
}

/**
 * Generate embeddings using LangChain embedding models
 * Falls back to hash-based embeddings if no embedding service is available
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const embeddingModel = getCachedEmbeddingModel();

  if (!embeddingModel) {
    logger.warn(
      "No embedding model available, using fallback hash-based embeddings"
    );
    return texts.map((text) => generateFallbackEmbedding(text));
  }

  try {
    // Use LangChain's embedDocuments method for batch embedding
    const embeddings = await embeddingModel.embedDocuments(texts);

    // Validate embeddings
    if (!embeddings || embeddings.length === 0) {
      throw new Error("No embeddings returned from model");
    }

    if (embeddings.length !== texts.length) {
      logger.warn(
        {
          expected: texts.length,
          received: embeddings.length,
        },
        "Embedding count mismatch"
      );
    }

    // Validate embedding dimensions
    const firstDim = embeddings[0]?.length;
    if (!firstDim || firstDim === 0) {
      throw new Error("Invalid embedding dimension");
    }

    logger.info(
      {
        provider: embeddingProviderName,
        textCount: texts.length,
        embeddingCount: embeddings.length,
        dimension: firstDim,
      },
      "Generated embeddings using LangChain"
    );

    return embeddings;
  } catch (error: any) {
    logger.error(
      {
        error: error.message || error,
        status: error.status,
        provider: embeddingProviderName,
        stack: error.stack,
      },
      "Failed to generate embeddings, using fallback"
    );

    // Fallback to hash-based embeddings
    logger.warn("Falling back to hash-based embeddings");
    return texts.map((text) => generateFallbackEmbedding(text));
  }
}

/**
 * Generate embedding for a single text
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const embeddings = await generateEmbeddings([text]);
  return embeddings[0];
}

/**
 * Generate embeddings for chunks
 */
export async function generateChunkEmbeddings(
  chunks: Chunk[]
): Promise<Embedding[]> {
  const texts = chunks.map((chunk) => chunk.content);
  const embeddings = await generateEmbeddings(texts);

  return chunks.map((chunk, index) => ({
    vector: embeddings[index],
    metadata: {
      filePath: chunk.filePath,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
      content: chunk.content,
    },
  }));
}

/**
 * Fallback embedding generator (improved hash-based with TF-IDF-like weighting)
 * This provides a better vector representation than simple hashing
 * Note: For production, use a proper embedding service (OpenAI, Cohere, etc.)
 */
function generateFallbackEmbedding(text: string): number[] {
  const dimension = 384; // Standard embedding dimension
  const embedding = new Array(dimension).fill(0);

  // Improved approach: use word frequency and position
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  const wordFreq = new Map<string, number>();

  // Count word frequencies
  words.forEach((word) => {
    wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
  });

  // Create embedding based on word hashes and frequencies
  let totalWeight = 0;
  wordFreq.forEach((freq, word) => {
    // Hash the word to multiple dimensions
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (hash << 5) - hash + word.charCodeAt(i);
      hash = hash & hash; // Convert to 32-bit integer
    }

    // Distribute hash across dimensions
    const indices: number[] = [];
    let tempHash = Math.abs(hash);
    for (let i = 0; i < 5; i++) {
      indices.push(tempHash % dimension);
      tempHash = Math.floor(tempHash / dimension);
    }

    // Weight by frequency (TF-like)
    const weight = Math.log(1 + freq);
    totalWeight += weight;

    indices.forEach((idx) => {
      embedding[idx] += weight;
    });
  });

  // Normalize
  const magnitude = Math.sqrt(
    embedding.reduce((sum, val) => sum + val * val, 0)
  );

  if (magnitude > 0) {
    return embedding.map((val) => val / magnitude);
  }

  // If all zeros, use simple character-based fallback
  for (let i = 0; i < text.length && i < dimension; i++) {
    embedding[i] = text.charCodeAt(i) / 255.0;
  }

  const finalMagnitude = Math.sqrt(
    embedding.reduce((sum, val) => sum + val * val, 0)
  );

  return finalMagnitude > 0
    ? embedding.map((val) => val / finalMagnitude)
    : embedding;
}

/**
 * Calculate cosine similarity between two embeddings
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}
