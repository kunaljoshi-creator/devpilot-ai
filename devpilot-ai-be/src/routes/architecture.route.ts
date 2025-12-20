import { Router } from "express";
import { ArchitectureController } from "@/controllers/architecture.controller";
import { ArchitectureStreamingController } from "../controllers/architectureStreaming.controller";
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
  private streamingController = new ArchitectureStreamingController();
  private componentController = new ArchitectureComponentController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // GENERATE ARCHITECTURE
    this.router.post(
      `${this.path}/generate`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateArchitectureSchema, "body"),
      this.architectureController.generateArchitecture
    );

    // STREAM ARCHITECTURE
    this.router.post(
      `${this.path}/stream`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateArchitectureSchema, "body"),
      this.streamingController.streamArchitecture
    );
    

    // GENERATE SINGLE COMPONENT (for step-by-step generation)
    this.router.post(
      `${this.path}/generate-component`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateComponentSchema, "body"),
      this.componentController.generateComponent
    );

    // ENHANCED ARCHITECTURE GENERATION (with memory & quality validation)
    this.router.post(
      `${this.path}/enhanced`,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateArchitectureSchema, "body"),
      this.architectureController.generateEnhancedArchitecture
    );
  }
}
