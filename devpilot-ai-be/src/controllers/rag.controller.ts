import { Request, Response, NextFunction } from "express";
import { RAGService } from "../services/ragClass.service";
import { GitHubService } from "../services/githubClass.service";
import { logger } from "../utils/logger";
import {
  RAGIndexInput,
  RAGQueryInput,
  CommitsSummaryInput,
  CommentsSummaryInput,
} from "../schemas/rag.schema";

export class RAGController {
  public ragService = new RAGService();
  public githubService = new GitHubService();

  // INDEX FOR RAG
  public indexRAG = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: RAGIndexInput = request.body;

      logger.info("RAG indexing request received");

      const result = await this.ragService.indexForRAG(body);

      logger.info(
        { indexId: result.indexId },
        "RAG indexing completed successfully"
      );
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "RAG indexing failed");
      next(error);
    }
  };

  // QUERY RAG
  public queryRAG = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: RAGQueryInput = request.body;

      logger.info(
        { question: body.question, indexId: body.indexId },
        "RAG query request received"
      );

      const result = await this.ragService.queryRAG(body);

      logger.info("RAG query completed successfully");
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "RAG query failed");
      next(error);
    }
  };

  // COMMITS SUMMARY
  public commitsSummary = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: CommitsSummaryInput = request.body;

      logger.info(
        { repoUrl: body.repoUrl },
        "Commits summary request received"
      );

      const result = await this.githubService.getCommitsSummary(body);

      logger.info(
        { totalCommits: result.totalCommits },
        "Commits summary completed successfully"
      );
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "Commits summary failed");
      next(error);
    }
  };

  // COMMENTS SUMMARY
  public commentsSummary = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: CommentsSummaryInput = request.body;

      logger.info(
        { repoUrl: body.repoUrl },
        "Comments summary request received"
      );

      const result = await this.githubService.getCommentsSummary(body);

      logger.info(
        { totalItems: result.totalItems },
        "Comments summary completed successfully"
      );
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "Comments summary failed");
      next(error);
    }
  };
}
