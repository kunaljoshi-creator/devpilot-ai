import {
  indexForRAG as indexForRAGUtil,
  queryRAG as queryRAGUtil,
} from "../services/rag.service";
import { logger } from "../utils/logger";
import { InternalServerErrorException } from "../exceptions";
import { RAGIndexInput, RAGQueryInput } from "../schemas/rag.schema";

export class RAGService {
  // INDEX FOR RAG
  public async indexForRAG(data: RAGIndexInput) {
    try {
      logger.info("Starting RAG indexing");

      const result = await indexForRAGUtil(data as any);

      logger.info(
        { indexId: result.indexId, chunksIndexed: result.chunksIndexed },
        "RAG indexing completed"
      );
      return result;
    } catch (error: any) {
      logger.error({ error: error.message }, "RAG indexing failed");
      throw new InternalServerErrorException(
        `RAG indexing failed: ${error.message}`
      );
    }
  }

  // QUERY RAG
  public async queryRAG(data: RAGQueryInput) {
    try {
      logger.info(
        { question: data.question, indexId: data.indexId },
        "Starting RAG query"
      );

      const result = await queryRAGUtil(data as any);

      logger.info({ chunksFound: result.chunks.length }, "RAG query completed");
      return result;
    } catch (error: any) {
      logger.error({ error: error.message }, "RAG query failed");
      throw new InternalServerErrorException(
        `RAG query failed: ${error.message}`
      );
    }
  }
}
