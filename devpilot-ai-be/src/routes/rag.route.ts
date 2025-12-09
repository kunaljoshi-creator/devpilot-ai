import { Router } from "express";
import { RAGController } from "../controllers/rag.controller";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import {
  RAGIndexSchema,
  RAGQuerySchema,
  CommitsSummarySchema,
  CommentsSummarySchema,
} from "../schemas/rag.schema";
import { aiRateLimiter } from "../middleware/rateLimiter";

export class RAGRoute {
  public path = "/api/rag";
  public router = Router();
  private ragController = new RAGController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // INDEX RAG
    this.router.post(
      `${this.path}/index`,
      aiRateLimiter,
      ZodValidationMiddleware(RAGIndexSchema, "body"),
      this.ragController.indexRAG
    );

    // QUERY RAG
    this.router.post(
      `${this.path}/query`,
      aiRateLimiter,
      ZodValidationMiddleware(RAGQuerySchema, "body"),
      this.ragController.queryRAG
    );

    // STREAM RAG QUERY
    this.router.post(
      `${this.path}/stream`,
      aiRateLimiter,
      ZodValidationMiddleware(RAGQuerySchema, "body"),
      this.ragController.queryRAG // Will be replaced with streaming controller
    );

    // COMMITS SUMMARY
    this.router.post(
      `${this.path}/commits`,
      aiRateLimiter,
      ZodValidationMiddleware(CommitsSummarySchema, "body"),
      this.ragController.commitsSummary
    );

    // COMMENTS SUMMARY
    this.router.post(
      `${this.path}/comments`,
      aiRateLimiter,
      ZodValidationMiddleware(CommentsSummarySchema, "body"),
      this.ragController.commentsSummary
    );
  }
}
