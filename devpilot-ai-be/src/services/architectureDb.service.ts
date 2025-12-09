import prisma from "@/db/prisma.client";
import { logger } from "@/utils/logger";
import { NotFoundException, BadRequestException } from "@/exceptions";
import { Prisma } from "@prisma/client";

export class ArchitectureService {
  //SAVE ARCHITECTURE
  public async saveArchitecture(
    userId: string,
    projectId: string,
    architectureData: {
      systemArchitecture: string;
      apiRoutes: any[];
      databaseSchema: any;
      mermaidDiagrams: any[];
      fileStructure: any;
      backendCode: any[];
      techStack?: string[];
      estimatedComplexity?: string;
    }
  ) {
    try {
      // VERIFY PROJECT OWNERSHIP
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      // CHECK IF ARCHITECTURE ALREADY EXISTS
      const existing = await prisma.architecture.findUnique({
        where: { projectId },
      });

      let architecture;
      if (existing) {
        // UPDATE EXISTING
        architecture = await prisma.architecture.update({
          where: { projectId },
          data: {
            systemArchitecture: architectureData.systemArchitecture,
            apiRoutes: architectureData.apiRoutes as Prisma.InputJsonValue,
            databaseSchema:
              architectureData.databaseSchema as Prisma.InputJsonValue,
            mermaidDiagrams:
              architectureData.mermaidDiagrams as Prisma.InputJsonValue,
            fileStructure:
              architectureData.fileStructure as Prisma.InputJsonValue,
            backendCode: architectureData.backendCode as Prisma.InputJsonValue,
            techStack: architectureData.techStack || [],
            estimatedComplexity: architectureData.estimatedComplexity,
          },
        });
        logger.info({ projectId, userId }, "Architecture updated");
      } else {
        // CREATE NEW
        architecture = await prisma.architecture.create({
          data: {
            projectId,
            systemArchitecture: architectureData.systemArchitecture,
            apiRoutes: architectureData.apiRoutes as Prisma.InputJsonValue,
            databaseSchema:
              architectureData.databaseSchema as Prisma.InputJsonValue,
            mermaidDiagrams:
              architectureData.mermaidDiagrams as Prisma.InputJsonValue,
            fileStructure:
              architectureData.fileStructure as Prisma.InputJsonValue,
            backendCode: architectureData.backendCode as Prisma.InputJsonValue,
            techStack: architectureData.techStack || [],
            estimatedComplexity: architectureData.estimatedComplexity,
          },
        });
        logger.info({ projectId, userId }, "Architecture created");
      }

      return architecture;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to save architecture");
      throw new BadRequestException("Failed to save architecture");
    }
  }

  //GET ARCHITECTURE BY PROJECT ID
  public async getArchitectureByProjectId(userId: string, projectId: string) {
    try {
      // VERIFY PROJECT OWNERSHIP
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      const architecture = await prisma.architecture.findUnique({
        where: { projectId },
        include: {
          project: true,
        },
      });

      if (!architecture) {
        throw new NotFoundException("Architecture not found for this project");
      }

      return architecture;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to get architecture");
      throw new BadRequestException("Failed to get architecture");
    }
  }

  //DELETE ARCHITECTURE
  public async deleteArchitecture(
    userId: string,
    projectId: string
  ): Promise<void> {
    try {
      // VERIFY PROJECT OWNERSHIP
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          userId,
          deletedAt: null,
        },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      const architecture = await prisma.architecture.findUnique({
        where: { projectId },
      });

      if (!architecture) {
        throw new NotFoundException("Architecture not found");
      }

      await prisma.architecture.delete({
        where: { projectId },
      });

      logger.info({ projectId, userId }, "Architecture deleted");
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, projectId, userId },
        "Failed to delete architecture"
      );
      throw new BadRequestException("Failed to delete architecture");
    }
  }
}
