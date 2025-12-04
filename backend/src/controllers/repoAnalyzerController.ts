import { Request, Response, NextFunction } from 'express';
import { analyzeRepository } from '../services/repoService';
import { RepoAnalyzeRequest } from '../types';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export async function analyzeRepoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: RepoAnalyzeRequest = req.body;

    if (!request.repoUrl || request.repoUrl.trim().length === 0) {
      throw new AppError('Repository URL is required', 400, 'VALIDATION_ERROR');
    }

    // Validate GitHub URL format
    if (!request.repoUrl.includes('github.com')) {
      throw new AppError(
        'Only GitHub repositories are supported',
        400,
        'VALIDATION_ERROR'
      );
    }

    logger.info({ repoUrl: request.repoUrl }, 'Repository analysis request');

    const result = await analyzeRepository(request);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

