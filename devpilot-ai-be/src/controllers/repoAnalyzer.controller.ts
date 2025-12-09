import { Request, Response, NextFunction } from "express";
import { RepoAnalyzerService } from "../services/repoAnalyzerClass.service";
import { logger } from "../utils/logger";
import { RepoAnalyzeInput } from "../schemas/repoAnalyzer.schema";

export class RepoAnalyzerController {
  public repoAnalyzerService = new RepoAnalyzerService();

  // ANALYZE REPOSITORY
  public analyzeRepo = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: RepoAnalyzeInput = request.body;

      logger.info(
        { repoUrl: body.repoUrl },
        "Repository analysis request received"
      );

      const result = await this.repoAnalyzerService.analyzeRepository(body);

      logger.info(
        { repoUrl: body.repoUrl },
        "Repository analysis completed successfully"
      );
      response.status(200).json(result);
    } catch (error) {
      logger.error({ error }, "Repository analysis failed");
      next(error);
    }
  };
}
