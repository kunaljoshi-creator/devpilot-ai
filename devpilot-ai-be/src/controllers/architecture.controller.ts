import { Request, Response, NextFunction } from "express";
import { ArchitectureService } from "../services/architecture.service";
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
}
