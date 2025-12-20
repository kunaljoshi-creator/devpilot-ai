import { Router } from "express";
import { DocumentationController } from "../controllers/documentation.controller";
import { AuthMiddleware } from "../middleware/auth.middleware";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import {
  GenerateDocumentationSchema,
  UpdateDocumentationSchema,
  ExportDocumentationSchema,
  DocumentationIdSchema,
  DocumentationProjectIdSchema,
} from "../schemas/documentation.schema";
import { aiRateLimiter } from "../middleware/rateLimiter";

export class DocumentationRoute {
  public path = "/api/documentation";
  public router = Router();
  private documentationController = new DocumentationController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // GENERATE DOCUMENTATION
    this.router.post(
      `${this.path}/generate`,
      AuthMiddleware,
      aiRateLimiter,
      ZodValidationMiddleware(GenerateDocumentationSchema, "body"),
      this.documentationController.generateDocumentation
    );

    // GET DOCUMENTATION BY PROJECT ID
    this.router.get(
      `${this.path}/:projectId`,
      AuthMiddleware,
      ZodValidationMiddleware(DocumentationProjectIdSchema, "params"),
      this.documentationController.getDocumentation
    );

    // UPDATE DOCUMENTATION
    this.router.put(
      `${this.path}/:id`,
      AuthMiddleware,
      ZodValidationMiddleware(DocumentationIdSchema, "params"),
      ZodValidationMiddleware(UpdateDocumentationSchema, "body"),
      this.documentationController.updateDocumentation
    );

    // DELETE DOCUMENTATION
    this.router.delete(
      `${this.path}/:id`,
      AuthMiddleware,
      ZodValidationMiddleware(DocumentationIdSchema, "params"),
      this.documentationController.deleteDocumentation
    );

    // EXPORT DOCUMENTATION
    this.router.get(
      `${this.path}/:id/export`,
      AuthMiddleware,
      ZodValidationMiddleware(DocumentationIdSchema, "params"),
      ZodValidationMiddleware(ExportDocumentationSchema, "query"),
      this.documentationController.exportDocumentation
    );
  }
}
