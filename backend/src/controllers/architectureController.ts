import { Request, Response, NextFunction } from 'express';
import { generateArchitecture } from '../services/architectureService';
import { ArchitectureRequest } from '../types';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export async function generateArchitectureHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: ArchitectureRequest = req.body;

    if (!request.prompt || request.prompt.trim().length === 0) {
      throw new AppError('Prompt is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ promptLength: request.prompt.length }, 'Architecture generation request');

    const result = await generateArchitecture(request);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

