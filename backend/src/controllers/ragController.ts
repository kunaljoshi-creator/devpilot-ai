import { Request, Response, NextFunction } from 'express';
import { indexForRAG, queryRAG } from '../services/ragService';
import { RAGIndexRequest, RAGQueryRequest } from '../types';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import {
  fetchCommits,
  fetchComments,
  summarizeCommits,
  summarizeComments,
} from '../services/githubService';
import {
  CommitsSummaryRequest,
  CommitsSummaryResponse,
  CommentsSummaryRequest,
  CommentsSummaryResponse,
} from '../types';

export async function indexRAGHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: RAGIndexRequest = req.body;

    if (!request.repoPath && !request.folderPath && (!request.files || request.files.length === 0)) {
      throw new AppError(
        'Must provide repoPath, folderPath, or files',
        400,
        'VALIDATION_ERROR'
      );
    }

    logger.info({ request }, 'RAG indexing request');

    const result = await indexForRAG(request);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function queryRAGHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: RAGQueryRequest = req.body;

    if (!request.question || request.question.trim().length === 0) {
      throw new AppError('Question is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ question: request.question, indexId: request.indexId }, 'RAG query request');

    const result = await queryRAG(request);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get commits summary from GitHub repository
 */
export async function commitsSummaryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: CommitsSummaryRequest = req.body;

    if (!request.repoUrl || request.repoUrl.trim().length === 0) {
      throw new AppError('Repository URL is required', 400, 'VALIDATION_ERROR');
    }

    if (!request.repoUrl.includes('github.com')) {
      throw new AppError(
        'Only GitHub repositories are supported',
        400,
        'VALIDATION_ERROR'
      );
    }

    logger.info({ repoUrl: request.repoUrl }, 'Commits summary request');

    const commits = await fetchCommits(
      request.repoUrl,
      request.githubToken,
      {
        branch: request.branch,
        perPage: request.perPage,
        since: request.since,
      }
    );

    let summary: string | undefined;
    if (request.generateSummary !== false && commits.length > 0) {
      summary = await summarizeCommits(commits);
    }

    const response: CommitsSummaryResponse = {
      commits,
      summary,
      totalCommits: commits.length,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get comments summary from GitHub repository
 */
export async function commentsSummaryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: CommentsSummaryRequest = req.body;

    if (!request.repoUrl || request.repoUrl.trim().length === 0) {
      throw new AppError('Repository URL is required', 400, 'VALIDATION_ERROR');
    }

    if (!request.repoUrl.includes('github.com')) {
      throw new AppError(
        'Only GitHub repositories are supported',
        400,
        'VALIDATION_ERROR'
      );
    }

    logger.info({ repoUrl: request.repoUrl }, 'Comments summary request');

    const comments = await fetchComments(request.repoUrl, request.githubToken, {
      type: request.type,
      perPage: request.perPage,
      state: request.state,
    });

    let summary: string | undefined;
    if (request.generateSummary !== false && comments.length > 0) {
      summary = await summarizeComments(comments);
    }

    const response: CommentsSummaryResponse = {
      comments,
      summary,
      totalItems: comments.length,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

