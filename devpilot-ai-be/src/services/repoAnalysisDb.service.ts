import prisma from "@/db/prisma.client";
import { logger } from "@/utils/logger";
import { NotFoundException, BadRequestException } from "@/exceptions";
import { Prisma } from "@prisma/client";
import { AnalysisStatus } from "@/schemas/repoAnalyzer.schema";

export class RepoAnalysisService {
  //CREATE ANALYSIS
  public async createAnalysis(
    userId: string,
    projectId: string,
    repoData: {
      repoUrl: string;
      repoName: string;
      repoBranch?: string;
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

      // CHECK IF ANALYSIS ALREADY EXISTS
      const existing = await prisma.repoAnalysis.findUnique({
        where: { projectId },
      });

      if (existing) {
        throw new BadRequestException(
          "Analysis already exists for this project"
        );
      }

      const analysis = await prisma.repoAnalysis.create({
        data: {
          projectId,
          repoUrl: repoData.repoUrl,
          repoName: repoData.repoName,
          repoBranch: repoData.repoBranch || "main",
          status: "PENDING",
        },
      });

      logger.info({ projectId, userId }, "Repo analysis created");

      return analysis;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to create analysis");
      throw new BadRequestException("Failed to create analysis");
    }
  }

  //UPDATE ANALYSIS STATUS
  public async updateAnalysisStatus(
    userId: string,
    projectId: string,
    status: AnalysisStatus,
    additionalData?: {
      errorMessage?: string;
      completedAt?: Date;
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

      const analysis = await prisma.repoAnalysis.update({
        where: { projectId },
        data: {
          status,
          errorMessage: additionalData?.errorMessage,
          completedAt:
            additionalData?.completedAt ||
            (status === "COMPLETED" ? new Date() : undefined),
        },
      });

      logger.info({ projectId, userId, status }, "Analysis status updated");

      return analysis;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, projectId, userId },
        "Failed to update analysis status"
      );
      throw new BadRequestException("Failed to update analysis status");
    }
  }

  //SAVE ANALYSIS RESULTS
  public async saveAnalysisResults(
    userId: string,
    projectId: string,
    analysisData: {
      summary?: string;
      bugs?: any[];
      codeSmells?: any[];
      securityIssues?: any[];
      suggestions?: any[];
      generatedReadme?: string;
      filesAnalyzed?: number;
      linesOfCode?: number;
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

      const analysis = await prisma.repoAnalysis.update({
        where: { projectId },
        data: {
          status: "COMPLETED",
          summary: analysisData.summary,
          bugs: analysisData.bugs as Prisma.InputJsonValue,
          codeSmells: analysisData.codeSmells as Prisma.InputJsonValue,
          securityIssues: analysisData.securityIssues as Prisma.InputJsonValue,
          suggestions: analysisData.suggestions as Prisma.InputJsonValue,
          generatedReadme: analysisData.generatedReadme,
          filesAnalyzed: analysisData.filesAnalyzed || 0,
          linesOfCode: analysisData.linesOfCode || 0,
          completedAt: new Date(),
        },
      });

      logger.info({ projectId, userId }, "Analysis results saved");

      return analysis;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error(
        { error, projectId, userId },
        "Failed to save analysis results"
      );
      throw new BadRequestException("Failed to save analysis results");
    }
  }

  //GET ANALYSIS BY PROJECT ID
  public async getAnalysisByProjectId(userId: string, projectId: string) {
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

      const analysis = await prisma.repoAnalysis.findUnique({
        where: { projectId },
        include: {
          project: true,
        },
      });

      if (!analysis) {
        throw new NotFoundException("Analysis not found for this project");
      }

      return analysis;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to get analysis");
      throw new BadRequestException("Failed to get analysis");
    }
  }

  //DELETE ANALYSIS
  public async deleteAnalysis(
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

      const analysis = await prisma.repoAnalysis.findUnique({
        where: { projectId },
      });

      if (!analysis) {
        throw new NotFoundException("Analysis not found");
      }

      await prisma.repoAnalysis.delete({
        where: { projectId },
      });

      logger.info({ projectId, userId }, "Analysis deleted");
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      logger.error({ error, projectId, userId }, "Failed to delete analysis");
      throw new BadRequestException("Failed to delete analysis");
    }
  }
}
