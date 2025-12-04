import { Request, Response, NextFunction } from 'express';
import { generateArchitectureStream, StreamEvent } from '../services/architectureStreamingService';
import { ArchitectureRequest } from '../types';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

/**
 * Stream architecture generation using Server-Sent Events (SSE)
 */
export async function streamArchitectureHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: ArchitectureRequest = req.body;

    if (!request.prompt || request.prompt.trim().length === 0) {
      throw new AppError('Prompt is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ promptLength: request.prompt.length }, 'Streaming architecture generation request');

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    // Send initial connection message
    res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Streaming started' })}\n\n`);

    // Stream architecture generation
    try {
      for await (const event of generateArchitectureStream(request)) {
        const data = JSON.stringify(event);
        res.write(`data: ${data}\n\n`);
        
        // Flush the response to ensure data is sent immediately
        if (typeof res.flush === 'function') {
          res.flush();
        }

        // If there's an error, break the loop
        if (event.type === 'error') {
          break;
        }

        // If complete, break the loop
        if (event.type === 'complete') {
          break;
        }
      }
    } catch (streamError: any) {
      logger.error({ error: streamError }, 'Error during streaming');
      const errorEvent: StreamEvent = {
        type: 'error',
        message: streamError.message || 'Streaming error occurred',
      };
      res.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
    }

    // Close the stream
    res.write(`data: ${JSON.stringify({ type: 'closed', message: 'Stream ended' })}\n\n`);
    res.end();
  } catch (error) {
    // If headers haven't been sent, use normal error handling
    if (!res.headersSent) {
      next(error);
    } else {
      // Otherwise, send error through stream
      const errorEvent: StreamEvent = {
        type: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
      res.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
      res.end();
    }
  }
}

