import { Request, Response, NextFunction } from "express";
import { ArchitectureService } from "../services/architecture.service";
import { streamArchitectureEnhanced } from "../services/architectureEnhanced.service";
import { logger } from "../utils/logger";
import { GenerateArchitectureInput } from "../schemas/architecture.schema";

export class ArchitectureController {
  public architectureService = new ArchitectureService();

  // GENERATE ARCHITECTURE
  public generateArchitecture = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: GenerateArchitectureInput = request.body;

      logger.info(
        { promptLength: body.prompt?.length || 0 },
        "Architecture generation request received"
      );

      const result = await this.architectureService.generateArchitecture(body);

      logger.info("Architecture generated successfully");
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "Architecture generation failed");
      next(error);
    }
  };

  // GENERATE ENHANCED ARCHITECTURE (with memory & quality validation)
  public generateEnhancedArchitecture = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: GenerateArchitectureInput = request.body;

      logger.info(
        { promptLength: body.prompt?.length || 0 },
        "Enhanced architecture generation request received"
      );

      // Set headers for SSE
      response.setHeader("Content-Type", "text/event-stream");
      response.setHeader("Cache-Control", "no-cache");
      response.setHeader("Connection", "keep-alive");

      // Stream enhanced architecture
      for await (const chunk of streamArchitectureEnhanced(body)) {
        response.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }

      response.end();
      logger.info("Enhanced architecture generation completed");
    } catch (error) {
      logger.error({ error }, "Enhanced architecture generation failed");
      next(error);
    }
  };
}
