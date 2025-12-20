import * as path from "path";
import { prisma } from "../db/prisma.client";
import { logger } from "../utils/logger";
import {
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from "../exceptions";
import {
  GenerateDocumentationInput,
  UpdateDocumentationInput,
  DocumentationResponse,
} from "../schemas/documentation.schema";
import * as aiService from "./documentationAI.service";
import * as analyzer from "../utils/codebaseAnalyzer";

export class DocumentationService {
  // ANALYZE PROJECT
  async analyzeProject(projectId: string) {
    try {
      // Get project from database
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
          architecture: true,
          repoAnalysis: true,
          ragIndex: true,
        },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      // Analyze codebase structure
      const baseDir = process.cwd();
      const prismaSchemaPath = path.join(
        baseDir,
        "src",
        "prisma",
        "schema.prisma"
      );
      const routesDir = path.join(baseDir, "src", "routes");
      const controllersDir = path.join(baseDir, "src", "controllers");
      const servicesDir = path.join(baseDir, "src", "services");
      const packageJsonPath = path.join(baseDir, "package.json");

      const analysis = {
        project,
        prismaSchema: analyzer.analyzePrismaSchema(prismaSchemaPath),
        routes: analyzer.analyzeAPIRoutes(routesDir),
        controllers: analyzer.analyzeControllers(controllersDir),
        services: analyzer.analyzeServices(servicesDir),
        techStack: analyzer.detectTechStack(packageJsonPath),
      };

      analysis.complexity = analyzer.calculateComplexity(analysis);

      logger.info({ projectId }, "Project analysis completed");
      return analysis;
    } catch (error) {
      logger.error({ error, projectId }, "Failed to analyze project");
      throw error;
    }
  }

  // GENERATE DOCUMENTATION
  async generateDocumentation(input: GenerateDocumentationInput & { userId?: string }) {
    try {
      const { projectId, prompt, type, options, userId } = input;

      logger.info(
        { projectId, hasPrompt: !!prompt, type },
        "Starting documentation generation"
      );

      // If prompt is provided, generate from prompt
      if (prompt && !projectId) {
        if (!userId) {
          throw new BadRequestException("User ID is required for prompt-based generation");
        }
        return await this.generateFromPrompt(prompt, type, options, userId);
      }

      // If projectId is provided, generate from project analysis
      if (!projectId) {
        throw new BadRequestException(
          "Either projectId or prompt must be provided"
        );
      }

      // Analyze project
      const analysis = await this.analyzeProject(projectId);

      // Determine which sections to generate
      const sections = this.determineSections(type, options);

      // Generate sections in parallel
      const results: any = {};
      const generatedFrom: string[] = [];

      if (sections.productOverview) {
        results.productOverview = await aiService.generateProductOverview(
          analysis
        );
        generatedFrom.push("codebase");
      }

      if (sections.coreFeatures) {
        const features = this.extractFeatures(analysis);
        results.coreFeatures = await aiService.generateFeatureDocumentation(
          features
        );
        generatedFrom.push("architecture");
      }

      if (sections.technicalArchitecture) {
        results.technicalArchitecture =
          await aiService.generateTechnicalArchitecture(analysis);
        generatedFrom.push("codebase");
      }

      if (sections.architectureDiagrams && options?.includeDiagrams) {
        results.architectureDiagrams =
          await aiService.generateArchitectureDiagrams(analysis);
      }

      if (sections.dataModels) {
        results.dataModels = await aiService.generateDataModelDocs(
          analysis.prismaSchema.rawSchema
        );
        generatedFrom.push("prisma_schema");
      }

      if (sections.apiReference) {
        results.apiReference = await aiService.generateAPIReference(
          analysis.routes
        );
        generatedFrom.push("api_routes");
      }

      if (sections.workflows && options?.includeWorkflows) {
        const workflows = this.extractWorkflows(analysis);
        results.workflows = await aiService.generateWorkflowDiagrams(workflows);
      }

      if (sections.useCases && options?.includeUseCases) {
        const features = this.extractFeatures(analysis);
        results.useCases = await aiService.generateUseCases(features);
      }

      if (sections.techStack && options?.includeTechStack) {
        results.techStack = await aiService.generateTechStackDocs(
          analysis.techStack.packageJson,
          analysis
        );
      }

      if (sections.securityFeatures) {
        results.securityFeatures = await aiService.generateSecurityDocs(
          analysis
        );
      }

      // Calculate metadata
      const wordCount = this.calculateWordCount(results);
      const diagramCount = this.calculateDiagramCount(results);

      // Save to database
      const documentation = await prisma.documentation.upsert({
        where: { projectId },
        create: {
          projectId,
          type,
          ...results,
          generatedFrom: Array.from(new Set(generatedFrom)),
          wordCount,
          diagramCount,
        },
        update: {
          type,
          ...results,
          generatedFrom: Array.from(new Set(generatedFrom)),
          wordCount,
          diagramCount,
        },
      });

      logger.info(
        { projectId, wordCount, diagramCount },
        "Documentation generated successfully"
      );

      return documentation as DocumentationResponse;
    } catch (error) {
      logger.error(
        { error, projectId: input.projectId },
        "Documentation generation failed"
      );
      throw new InternalServerErrorException(
        "Failed to generate documentation"
      );
    }
  }

  // DETERMINE SECTIONS TO GENERATE
  private determineSections(type: string, options?: any) {
    const sections: any = {
      productOverview: false,
      coreFeatures: false,
      technicalArchitecture: false,
      architectureDiagrams: false,
      dataModels: false,
      apiReference: false,
      workflows: false,
      useCases: false,
      techStack: false,
      securityFeatures: false,
    };

    switch (type) {
      case "PRODUCT_OVERVIEW":
        sections.productOverview = true;
        sections.coreFeatures = true;
        sections.useCases = true;
        break;
      case "TECHNICAL_ARCHITECTURE":
        sections.technicalArchitecture = true;
        sections.architectureDiagrams = true;
        sections.techStack = true;
        break;
      case "API_REFERENCE":
        sections.apiReference = true;
        break;
      case "DEVELOPER_GUIDE":
        sections.dataModels = true;
        sections.apiReference = true;
        sections.workflows = true;
        break;
      case "COMPREHENSIVE":
      default:
        Object.keys(sections).forEach((key) => (sections[key] = true));
        break;
    }

    return sections;
  }

  // EXTRACT FEATURES FROM ANALYSIS
  private extractFeatures(analysis: any) {
    const features: any[] = [];

    // Extract from controllers
    if (analysis.controllers) {
      for (const controller of analysis.controllers) {
        features.push({
          name: controller.name,
          methods: controller.methods,
        });
      }
    }

    // Extract from architecture if available
    if (analysis.project.architecture) {
      const arch = analysis.project.architecture;
      if (arch.apiRoutes) {
        features.push({
          name: "API Endpoints",
          routes: arch.apiRoutes,
        });
      }
    }

    return features;
  }

  // EXTRACT WORKFLOWS FROM ANALYSIS
  private extractWorkflows(analysis: any) {
    const workflows: any[] = [];

    // Extract common workflows based on routes
    if (analysis.routes) {
      for (const route of analysis.routes) {
        workflows.push({
          name: `${route.name} workflow`,
          endpoints: route.endpoints,
        });
      }
    }

    return workflows;
  }

  // CALCULATE WORD COUNT
  private calculateWordCount(results: any): number {
    let count = 0;

    for (const key in results) {
      if (typeof results[key] === "string") {
        count += results[key].split(/\s+/).length;
      }
    }

    return count;
  }

  // CALCULATE DIAGRAM COUNT
  private calculateDiagramCount(results: any): number {
    let count = 0;

    if (results.architectureDiagrams) {
      count += results.architectureDiagrams.length;
    }

    if (results.workflows) {
      count += results.workflows.length;
    }

    return count;
  }

  // GET DOCUMENTATION BY PROJECT ID
  async getDocumentation(projectId: string, userId: string) {
    try {
      const documentation = await prisma.documentation.findUnique({
        where: { projectId },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              userId: true,
            },
          },
        },
      });

      if (!documentation) {
        throw new NotFoundException("Documentation not found");
      }

      // Verify ownership
      if (documentation.project.userId !== userId) {
        throw new BadRequestException("Unauthorized access to documentation");
      }

      return documentation as DocumentationResponse;
    } catch (error) {
      logger.error({ error, projectId }, "Failed to get documentation");
      throw error;
    }
  }

  // GET DOCUMENTATION BY ID
  async getDocumentationById(id: string, userId: string) {
    try {
      const documentation = await prisma.documentation.findUnique({
        where: { id },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              userId: true,
            },
          },
        },
      });

      if (!documentation) {
        throw new NotFoundException("Documentation not found");
      }

      // Verify ownership
      if (documentation.project.userId !== userId) {
        throw new BadRequestException("Unauthorized access to documentation");
      }

      return documentation as DocumentationResponse;
    } catch (error) {
      logger.error({ error, id }, "Failed to get documentation by ID");
      throw error;
    }
  }

  // UPDATE DOCUMENTATION
  async updateDocumentation(
    id: string,
    userId: string,
    data: UpdateDocumentationInput
  ) {
    try {
      // Get existing documentation
      const existing = await prisma.documentation.findUnique({
        where: { id },
        include: {
          project: {
            select: { userId: true },
          },
        },
      });

      if (!existing) {
        throw new NotFoundException("Documentation not found");
      }

      // Verify ownership
      if (existing.project.userId !== userId) {
        throw new BadRequestException("Unauthorized access to documentation");
      }

      // Update
      const updated = await prisma.documentation.update({
        where: { id },
        data,
      });

      logger.info({ id }, "Documentation updated");
      return updated as DocumentationResponse;
    } catch (error) {
      logger.error({ error, id }, "Failed to update documentation");
      throw error;
    }
  }

  // DELETE DOCUMENTATION
  async deleteDocumentation(id: string, userId: string) {
    try {
      // Get existing documentation
      const existing = await prisma.documentation.findUnique({
        where: { id },
        include: {
          project: {
            select: { userId: true },
          },
        },
      });

      if (!existing) {
        throw new NotFoundException("Documentation not found");
      }

      // Verify ownership
      if (existing.project.userId !== userId) {
        throw new BadRequestException("Unauthorized access to documentation");
      }

      // Delete
      await prisma.documentation.delete({
        where: { id },
      });

      logger.info({ id }, "Documentation deleted");
    } catch (error) {
      logger.error({ error, id }, "Failed to delete documentation");
      throw error;
    }
  }

  // GENERATE DOCUMENTATION FROM PROMPT
  async generateFromPrompt(
    prompt: string,
    type: string,
    options?: any,
    userId?: string
  ): Promise<DocumentationResponse> {
    try {
      logger.info({ type, promptLength: prompt.length }, "Generating documentation from prompt");

      // Validate API key is available
      const { GEMINI_API_KEY } = await import("../config");
      if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === "") {
        throw new BadRequestException(
          "GEMINI_API_KEY is not configured. Please set it in your .env file."
        );
      }

      // Generate documentation using AI
      const results = await aiService.generateDocumentationFromPrompt(
        prompt,
        type,
        options
      );

      // Calculate metadata
      const wordCount = this.calculateWordCount(results);
      const diagramCount = this.calculateDiagramCount(results);

      // Create a temporary project for prompt-based documentation
      // Extract project name from prompt (first 50 chars)
      const projectName = prompt.substring(0, 50).trim() || "Documentation Project";
      
      const project = await prisma.project.create({
        data: {
          name: projectName,
          description: `Documentation generated from prompt: ${prompt.substring(0, 100)}...`,
          userId: userId || "system", // Use system if no userId provided
          prompt: prompt,
        },
      });

      // Save documentation to database
      const documentation = await prisma.documentation.create({
        data: {
          projectId: project.id,
          type,
          ...results,
          generatedFrom: ["user_prompt"],
          wordCount,
          diagramCount,
        },
      });

      logger.info(
        { id: documentation.id, projectId: project.id, wordCount, diagramCount },
        "Documentation generated from prompt successfully"
      );

      return documentation as DocumentationResponse;
    } catch (error) {
      logger.error({ error, prompt: prompt.substring(0, 100) }, "Failed to generate documentation from prompt");
      throw new InternalServerErrorException(
        "Failed to generate documentation from prompt"
      );
    }
  }
}
