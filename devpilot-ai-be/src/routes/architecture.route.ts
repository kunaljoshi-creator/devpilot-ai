import { Router } from "express";
import { ArchitectureController } from "@/controllers/architecture.controller";
import { ArchitectureComponentController } from "../controllers/architectureComponent.controller";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import {
  GenerateArchitectureSchema,
  GenerateComponentSchema,
} from "../schemas/architecture.schema";
import { aiRateLimiter } from "../middleware/rateLimiter";

export class ArchitectureRoute {
  public path = "/api/architecture";
  public router = Router();
  private architectureController = new ArchitectureController();
  private componentController = new ArchitectureComponentController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // ENHANCED ARCHITECTURE GENERATION (with memory & quality validation)
    // This is the primary streaming API
    this.router.post(
      `${this.path}/enhanced`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateArchitectureSchema, "body"),
      this.architectureController.generateEnhancedArchitecture
    );

    // GENERATE SINGLE COMPONENT (for step-by-step generation)
    this.router.post(
      `${this.path}/generate-component`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateComponentSchema, "body"),
      this.componentController.generateComponent
    );
  }
}
