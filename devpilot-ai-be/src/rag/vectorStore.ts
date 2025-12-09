import { QdrantClient } from "@qdrant/js-client-rest";
import { logger } from "../utils/logger";
import { Chunk, RAGChunk } from "../interfaces";
import { generateChunkEmbeddings, cosineSimilarity } from "../utils/embeddings";
import { QDRANT_URL, QDRANT_API_KEY } from "../config";

let qdrantClient: QdrantClient | null = null;
const inMemoryStore = new Map<
  string,
  Array<{ embedding: number[]; chunk: Chunk }>
>();

/**
 * Initialize Qdrant client
 */
function getQdrantClient(): QdrantClient | null {
  if (qdrantClient) {
    return qdrantClient;
  }

  try {
    const url = QDRANT_URL;
    const apiKey = QDRANT_API_KEY;

    const config: any = { url };
    if (apiKey) {
      config.apiKey = apiKey;
    }

    qdrantClient = new QdrantClient(config);
    logger.info(
      { url: url.replace(/\/\/.*@/, "//***@") },
      "Qdrant client initialized"
    );
    return qdrantClient;
  } catch (error) {
    logger.warn(
      { error },
      "Qdrant client initialization failed, using in-memory store"
    );
    return null;
  }
}

/**
 * Store chunks in vector database
 */
export async function storeChunks(
  indexId: string,
  chunks: Chunk[]
): Promise<void> {
  try {
    const client = getQdrantClient();
    const collectionName = `index_${indexId}`;

    if (client) {
      // Use Qdrant
      try {
        // Check if collection exists, create if not
        const collections = await client.getCollections();
        const collectionExists = collections.collections.some(
          (col) => col.name === collectionName
        );

        if (!collectionExists) {
          // Get embedding dimension from first chunk
          const embeddings = await generateChunkEmbeddings([chunks[0]]);
          const vectorSize = embeddings[0].vector.length;

          await client.createCollection(collectionName, {
            vectors: {
              size: vectorSize,
              distance: "Cosine",
            },
          });
          logger.info(
            { collectionName, vectorSize },
            "Created Qdrant collection"
          );
        }

        // Generate embeddings for all chunks
        const embeddings = await generateChunkEmbeddings(chunks);
        const points = chunks.map((chunk, i) => ({
          id: `${indexId}_${i}`,
          vector: embeddings[i].vector,
          payload: {
            filePath: chunk.filePath,
            startLine: chunk.startLine,
            endLine: chunk.endLine,
            content: chunk.content,
          },
        }));

        // Upsert points in batches
        const batchSize = 100;
        for (let i = 0; i < points.length; i += batchSize) {
          const batch = points.slice(i, i + batchSize);
          await client.upsert(collectionName, {
            wait: true,
            points: batch,
          });
        }

        logger.info(
          { indexId, chunkCount: chunks.length },
          "Chunks stored in Qdrant"
        );
      } catch (error: any) {
        logger.error(
          { error, collectionName },
          "Failed to store in Qdrant, falling back to memory"
        );
        // Fallback to in-memory
        const embeddings = await generateChunkEmbeddings(chunks);
        inMemoryStore.set(
          indexId,
          embeddings.map((e, i) => ({
            embedding: e.vector,
            chunk: chunks[i],
          }))
        );
        logger.info(
          { indexId, chunkCount: chunks.length },
          "Chunks stored in memory (fallback)"
        );
      }
    } else {
      // Use in-memory store
      const embeddings = await generateChunkEmbeddings(chunks);
      inMemoryStore.set(
        indexId,
        embeddings.map((e, i) => ({
          embedding: e.vector,
          chunk: chunks[i],
        }))
      );

      logger.info(
        { indexId, chunkCount: chunks.length },
        "Chunks stored in memory"
      );
    }
  } catch (error: any) {
    logger.error({ error, indexId }, "Failed to store chunks");
    throw new Error(
      `Failed to store chunks: ${error?.message || "Unknown error"}`
    );
  }
}

/**
 * Search for similar chunks
 */
export async function searchChunks(
  indexId: string,
  queryEmbedding: number[],
  maxResults: number = 5
): Promise<RAGChunk[]> {
  try {
    const client = getQdrantClient();
    const collectionName = `index_${indexId}`;

    if (client) {
      try {
        // Use Qdrant
        const searchResults = await client.search(collectionName, {
          vector: queryEmbedding,
          limit: maxResults,
          with_payload: true,
        });

        const chunks: RAGChunk[] = searchResults.map((result) => ({
          content: (result.payload?.content as string) || "",
          filePath: (result.payload?.filePath as string) || "",
          startLine: (result.payload?.startLine as number) || 0,
          endLine: (result.payload?.endLine as number) || 0,
          score: result.score || 0,
        }));

        return chunks;
      } catch (error: any) {
        logger.warn(
          { error, collectionName },
          "Qdrant search failed, falling back to memory"
        );
        // Fallback to in-memory
        return searchInMemory(indexId, queryEmbedding, maxResults);
      }
    } else {
      // Use in-memory store
      return searchInMemory(indexId, queryEmbedding, maxResults);
    }
  } catch (error: any) {
    logger.error({ error, indexId }, "Failed to search chunks");
    throw new Error(
      `Failed to search chunks: ${error?.message || "Unknown error"}`
    );
  }
}

/**
 * Search in-memory store
 */
function searchInMemory(
  indexId: string,
  queryEmbedding: number[],
  maxResults: number
): RAGChunk[] {
  const stored = inMemoryStore.get(indexId);
  if (!stored) {
    return [];
  }

  // Calculate similarities
  const similarities = stored.map((item) => ({
    similarity: cosineSimilarity(queryEmbedding, item.embedding),
    chunk: item.chunk,
  }));

  // Sort by similarity and take top results
  similarities.sort((a, b) => b.similarity - a.similarity);

  return similarities.slice(0, maxResults).map((item) => ({
    content: item.chunk.content,
    filePath: item.chunk.filePath,
    startLine: item.chunk.startLine,
    endLine: item.chunk.endLine,
    score: item.similarity,
  }));
}

/**
 * Delete an index
 */
export async function deleteIndex(indexId: string): Promise<void> {
  try {
    const client = getQdrantClient();
    const collectionName = `index_${indexId}`;

    if (client) {
      try {
        await client.deleteCollection(collectionName);
        logger.info({ indexId }, "Index deleted from Qdrant");
      } catch (error: any) {
        logger.warn(
          { error, indexId },
          "Failed to delete from Qdrant, deleting from memory"
        );
        inMemoryStore.delete(indexId);
      }
    } else {
      inMemoryStore.delete(indexId);
      logger.info({ indexId }, "Index deleted from memory");
    }
  } catch (error: any) {
    logger.warn({ error, indexId }, "Failed to delete index");
  }
}

/**
 * Check if index exists
 */
export async function indexExists(indexId: string): Promise<boolean> {
  try {
    const client = getQdrantClient();
    const collectionName = `index_${indexId}`;

    if (client) {
      try {
        const collections = await client.getCollections();
        return collections.collections.some(
          (col) => col.name === collectionName
        );
      } catch {
        return inMemoryStore.has(indexId);
      }
    } else {
      return inMemoryStore.has(indexId);
    }
  } catch (error) {
    return inMemoryStore.has(indexId);
  }
}
