import { Request, Response, NextFunction } from "express";
import { ComponentGeneratorService } from "../services/architecture/componentGenerator.service";
import { GenerateComponentSchema } from "../schemas/architecture.schema";
import { logger } from "../utils/logger";

export class ArchitectureComponentController {
  private componentGenerator = new ComponentGeneratorService();

  /**
   * Generate a single architecture component
   */
  public generateComponent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { prompt, component, existingData } = req.body;

      logger.info(
        { component, promptLength: prompt?.length || 0 },
        "Generating single architecture component"
      );

      const result = await this.componentGenerator.generateComponent(
        component,
        prompt,
        existingData
      );

      res.status(200).json({
        success: true,
        component,
        data: result,
        message: `${component} generated successfully`,
      });
    } catch (error) {
      next(error);
    }
  };
}
