import prisma from "@/db/prisma.client";
import { logger } from "@/utils/logger";
import { NotFoundException, BadRequestException } from "@/exceptions";
import {
  IProject,
  IProjectWithRelations,
  IPaginatedProjects,
} from "@/interfaces/project.interface";
import { ProjectType } from "@/schemas/project.schema";
import { Prisma } from "@prisma/client";

export class ProjectsService {
  //CREATE PROJECT
  public async createProject(
    userId: string,
    name: string,
    description?: string,
    type: ProjectType = "COMBINED",
    prompt?: string,
    tags: string[] = [],
    metadata?: Prisma.JsonValue
  ): Promise<IProject> {
    try {
      const project = await prisma.project.create({
        data: {
          userId,
          name,
          description,
          type,
          prompt,
          tags,
          metadata: metadata as Prisma.InputJsonValue,
        },
      });

      logger.info({ projectId: project.id, userId }, "Project created");

      return project as IProject;
    } catch (error) {
      logger.error({ error, userId }, "Failed to create project");
      throw new BadRequestException("Failed to create project");
    }
  }

  //LIST PROJECTS
  public async listProjects(
    userId: string,
    page: number = 1,
    limit: number = 20,
    type?: ProjectType,
    search?: string
  ): Promise<IPaginatedProjects> {
    try {
      const skip = (page - 1) * limit;

      const where: Prisma.ProjectWhereInput = {
        userId,
        deletedAt: null,
        ...(type && { type }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { tags: { has: search } },
          ],
        }),
      };

      const [projects, total] = await Promise.all([
        prisma.project.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.project.count({ where }),
      ]);

      return {
        projects: projects as IProject[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error({ error, userId }, "Failed to list projects");
      throw new BadRequestException("Failed to list projects");
    }
  }

  //GET PROJECT BY ID
  public async getProjectById(
    projectId: string,
    userId: string
  ): Promise<IProjectWithRelations> {
    try {
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
        include: {
          architecture: true,
          repoAnalysis: true,
          ragIndex: true,
        },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      return project as IProjectWithRelations;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to get project");
      throw new BadRequestException("Failed to get project");
    }
  }

  //UPDATE PROJECT
  public async updateProject(
    projectId: string,
    userId: string,
    updates: {
      name?: string;
      description?: string;
      type?: ProjectType;
      prompt?: string;
      tags?: string[];
      metadata?: Prisma.JsonValue;
    }
  ): Promise<IProject> {
    try {
      // VERIFY OWNERSHIP
      const existing = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
      });

      if (!existing) {
        throw new NotFoundException("Project not found");
      }

      const project = await prisma.project.update({
        where: { id: projectId },
        data: {
          ...updates,
          metadata: updates.metadata as Prisma.InputJsonValue,
        },
      });

      logger.info({ projectId, userId }, "Project updated");

      return project as IProject;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to update project");
      throw new BadRequestException("Failed to update project");
    }
  }

  //DELETE PROJECT (SOFT DELETE)
  public async deleteProject(projectId: string, userId: string): Promise<void> {
    try {
      // VERIFY OWNERSHIP
      const existing = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
      });

      if (!existing) {
        throw new NotFoundException("Project not found");
      }

      await prisma.project.update({
        where: { id: projectId },
        data: { deletedAt: new Date() },
      });

      logger.info({ projectId, userId }, "Project deleted");
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to delete project");
      throw new BadRequestException("Failed to delete project");
    }
  }
}
