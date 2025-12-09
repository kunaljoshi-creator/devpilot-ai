import { Router } from "express";
import { RepoAnalyzerController } from "../controllers/repoAnalyzer.controller";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import { AnalyzeRepoSchema } from "../schemas/repoAnalyzer.schema";
import { aiRateLimiter } from "../middleware/rateLimiter";

export class RepoAnalyzerRoute {
  public path = "/api/repo";
  public router = Router();
  private repoAnalyzerController = new RepoAnalyzerController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // ANALYZE REPOSITORY
    this.router.post(
      `${this.path}/analyze`,
      aiRateLimiter,
      ZodValidationMiddleware(AnalyzeRepoSchema, "body"),
      this.repoAnalyzerController.analyzeRepo
    );
  }
}
