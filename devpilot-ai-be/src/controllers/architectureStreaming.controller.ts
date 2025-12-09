import { Request, Response, NextFunction } from "express";
import {
  ArchitectureStreamingService,
  StreamEvent,
} from "../services/architectureStreaming.service";
import { streamArchitectureWithAISDK } from "../services/architectureAISDK.service";
import { ArchitectureRequest } from "../interfaces";
import { logger } from "../utils/logger";
import { BadRequestException } from "@/exceptions";

export class ArchitectureStreamingController {
  public streamingService = new ArchitectureStreamingService();

  // STREAM ARCHITECTURE GENERATION
  public streamArchitecture = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const request: ArchitectureRequest = req.body;

      logger.info(
        { promptLength: request.prompt?.length || 0 },
        "Streaming architecture generation request received"
      );

      if (!request.prompt || request.prompt.trim().length === 0) {
        logger.warn(
          "Streaming architecture generation failed: Prompt is required"
        );
        throw new BadRequestException("Prompt is required");
      }

      // SET UP SSE HEADERS
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no"); // Disable nginx buffering

      // SEND INITIAL CONNECTION MESSAGE
      res.write(
        `data: ${JSON.stringify({
          type: "connected",
          message: "Streaming started",
        })}\n\n`
      );

      // STREAM ARCHITECTURE GENERATION using AI SDK
      try {
        for await (const event of streamArchitectureWithAISDK(request)) {
          const data = JSON.stringify(event);
          res.write(`data: ${data}\n\n`);

          // Flush the response to ensure data is sent immediately
          if (typeof (res as any).flush === "function") {
            (res as any).flush();
          }

          // If there's an error, break the loop
          if (event.type === "error") {
            break;
          }

          // If complete, break the loop
          if (event.type === "complete") {
            break;
          }
        }
      } catch (streamError: any) {
        logger.error({ error: streamError }, "Error during streaming");
        const errorEvent: StreamEvent = {
          type: "error",
          message: streamError.message || "Streaming error occurred",
        };
        res.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
      }

      // CLOSE THE STREAM
      res.write(
        `data: ${JSON.stringify({
          type: "closed",
          message: "Stream ended",
        })}\n\n`
      );
      res.end();
    } catch (error) {
      // If headers haven't been sent, use normal error handling
      if (!res.headersSent) {
        logger.error({ error }, "Streaming architecture generation failed");
        next(error);
      } else {
        // Otherwise, send error through stream
        const errorEvent: StreamEvent = {
          type: "error",
          message: error instanceof Error ? error.message : "Unknown error",
        };
        res.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
        res.end();
      }
    }
  };
}

// Export handler for backward compatibility
export const streamArchitectureHandler = new ArchitectureStreamingController()
  .streamArchitecture;
