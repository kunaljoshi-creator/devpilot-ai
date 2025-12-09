import { Request, Response, NextFunction } from "express";
import { ProjectsService } from "../services/projects.service";
import { logger } from "../utils/logger";
import {
  CreateProjectInput,
  UpdateProjectInput,
  ListProjectsQueryInput,
} from "../schemas/project.schema";

export class ProjectsController {
  private projectsService = new ProjectsService();

  //CREATE PROJECT
  public createProject = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("createProject called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { name, description, type, prompt, tags, metadata } =
        request.body as CreateProjectInput;

      logger.info({ userId, projectName: name }, "Creating project");

      const project = await this.projectsService.createProject(
        userId,
        name,
        description,
        type,
        prompt,
        tags,
        metadata
      );

      response.status(201).json({
        message: "Project created successfully",
        project,
      });
    } catch (error) {
      next(error);
    }
  };

  //LIST PROJECTS
  public listProjects = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("listProjects called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { page, limit, type, search } =
        request.query as unknown as ListProjectsQueryInput;

      logger.info({ userId, page, limit }, "Listing projects");

      const result = await this.projectsService.listProjects(
        userId,
        page,
        limit,
        type,
        search
      );

      response.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  //GET PROJECT BY ID
  public getProjectById = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("getProjectById called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;

      logger.info({ userId, projectId: id }, "Getting project");

      const project = await this.projectsService.getProjectById(id, userId);

      response.status(200).json({
        project,
      });
    } catch (error) {
      next(error);
    }
  };

  //UPDATE PROJECT
  public updateProject = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("updateProject called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;
      const updates = request.body as UpdateProjectInput;

      logger.info({ userId, projectId: id }, "Updating project");

      const project = await this.projectsService.updateProject(
        id,
        userId,
        updates
      );

      response.status(200).json({
        message: "Project updated successfully",
        project,
      });
    } catch (error) {
      next(error);
    }
  };

  //DELETE PROJECT
  public deleteProject = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        logger.error("deleteProject called without user in request");
        throw new Error("User not authenticated");
      }

      const userId = request.user.id;
      const { id } = request.params;

      logger.info({ userId, projectId: id }, "Deleting project");

      await this.projectsService.deleteProject(id, userId);

      response.status(200).json({
        message: "Project deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  };
}
