import { Router } from "express";
import { Routes } from "@/interfaces/routes.interface";
import { ProjectsController } from "../controllers/projects.controller";
import { ZodValidationMiddleware } from "../middleware/zodValidation.middleware";
import { AuthMiddleware } from "../middleware/auth.middleware";
import { generalRateLimiter } from "../middleware/rateLimiter";
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  ProjectIdSchema,
  ListProjectsQuerySchema,
} from "../schemas/project.schema";

export class ProjectsRoute implements Routes {
  public path = "/api/projects";
  public router = Router();
  private projectsController = new ProjectsController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    //CREATE PROJECT
    this.router.post(
      `${this.path}`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(CreateProjectSchema, "body"),
      this.projectsController.createProject
    );

    //LIST PROJECTS
    this.router.get(
      `${this.path}`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ListProjectsQuerySchema, "query"),
      this.projectsController.listProjects
    );

    //GET PROJECT BY ID
    this.router.get(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ProjectIdSchema, "params"),
      this.projectsController.getProjectById
    );

    //UPDATE PROJECT
    this.router.put(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ProjectIdSchema, "params"),
      ZodValidationMiddleware(UpdateProjectSchema, "body"),
      this.projectsController.updateProject
    );

    //DELETE PROJECT
    this.router.delete(
      `${this.path}/:id`,
      AuthMiddleware,
      generalRateLimiter,
      ZodValidationMiddleware(ProjectIdSchema, "params"),
      this.projectsController.deleteProject
    );
  }
}
