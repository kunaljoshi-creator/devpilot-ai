import { google } from "@ai-sdk/google";
import { streamText, generateObject } from "ai";
import { z } from "zod";
import { GEMINI_API_KEY, GEMINI_MODEL } from "../config";
import { ArchitectureRequest, ArchitectureComponent } from "../interfaces";
import { logger } from "../utils/logger";
import { ArchitectureMemoryService } from "../utils/architectureMemory";
import {
  getEnhancedSystemArchitecturePrompt,
  getEnhancedAPIRoutesPrompt,
  getEnhancedDatabaseSchemaPrompt,
  getEnhancedRealTimePrompt,
  getEnhancedSecurityPrompt,
  getEnhancedScalabilityPrompt,
  getEnhancedDeploymentPrompt,
  getEnhancedImplementationPlanPrompt,
  getEnhancedProductOverviewPrompt,
  MERMAID_SYNTAX_GUIDELINES,
} from "../utils/enhancedPrompts";
import { ArchitecturePlannerService } from "./architecture/planner.service";
import { QualityValidatorService } from "../utils/qualityValidator";

// Get API key and clean it
function getApiKey(): string {
  const key = GEMINI_API_KEY;
  if (key && key.startsWith('"') && key.endsWith('"')) {
    return key.slice(1, -1);
  }
  return key || "";
}

function getModelName(): string {
  return GEMINI_MODEL || "gemini-1.5-flash";
}

/**
 * Create a Google model instance with API key
 */
function createGoogleModel() {
  const apiKey = getApiKey();
  if (!apiKey || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  // Set API key in environment if not already set (for @ai-sdk/google)
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;
  }

  return google(getModelName());
}

const SYSTEM_INSTRUCTION = `You are an expert software architect creating comprehensive, professional product documentation.
Generate detailed, production-ready system architectures that are:
- Comprehensive and well-structured
- Specific with exact technologies and versions
- Complete with detailed justifications
- Following industry best practices
- Ready for implementation
- Professional and documentation-quality

Always provide detailed, actionable outputs with NO placeholders, TODOs, or generic terms.
Use specific technology names (PostgreSQL 15, not "database"; React 18, not "frontend framework").`;

/**
 * Enhanced: Stream system architecture using AI SDK with memory context
 */
export async function streamSystemArchitectureEnhanced(
  prompt: string,
  memory: ArchitectureMemoryService
) {
  const contextSummary = memory.getContextSummary();

  const enhancedPrompt = getEnhancedSystemArchitecturePrompt({
    userPrompt: prompt,
    context: contextSummary,
    minWords: 800,
  });

  const model = createGoogleModel();

  const result = await streamText({
    model,
    prompt: enhancedPrompt,
    system: SYSTEM_INSTRUCTION,
    temperature: 0.7,
    maxTokens: 4000, // Allow longer responses
  });

  return result;
}

/**
 * Enhanced: Generate API routes with context awareness
 */
export async function generateAPIRoutesEnhanced(
  prompt: string,
  memory: ArchitectureMemoryService
) {
  const context = memory.getContextForComponent("apiRoutes");

  const enhancedPrompt = getEnhancedAPIRoutesPrompt({
    userPrompt: prompt,
    context,
  });

  const model = createGoogleModel();

  const apiRoutesSchema = z.object({
    routes: z.array(
      z.object({
        method: z.string(),
        path: z.string(),
        description: z.string(),
        authentication: z.string().optional(),
        rateLimit: z.string().optional(),
        requestBody: z.any().optional(),
        responseBody: z.any().optional(),
        errors: z.any().optional(),
        exampleRequest: z.any().optional(),
        exampleResponse: z.any().optional(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${enhancedPrompt}`,
    schema: apiRoutesSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as { routes: any[] };
  return Array.isArray(typedResult.routes) ? typedResult.routes : [];
}

/**
 * Enhanced: Generate database schema with context awareness
 */
export async function generateDatabaseSchemaEnhanced(
  prompt: string,
  memory: ArchitectureMemoryService
) {
  const context = memory.getContextForComponent("databaseSchema");

  const enhancedPrompt = getEnhancedDatabaseSchemaPrompt({
    userPrompt: prompt,
    context,
  });

  const model = createGoogleModel();

  const databaseSchema = z.object({
    tables: z.array(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        columns: z.array(
          z.object({
            name: z.string(),
            type: z.string(),
            nullable: z.boolean().optional(),
            primaryKey: z.boolean().optional(),
            foreignKey: z.string().optional(),
            default: z.string().optional(),
            description: z.string().optional(),
          })
        ),
        indexes: z
          .array(
            z.object({
              name: z.string(),
              columns: z.array(z.string()),
              unique: z.boolean().optional(),
              type: z.string().optional(),
            })
          )
          .optional(),
      })
    ),
    relationships: z.array(
      z.object({
        from: z.string(),
        to: z.string(),
        type: z.string(),
        foreignKey: z.string().optional(),
        onDelete: z.string().optional(),
        onUpdate: z.string().optional(),
        description: z.string().optional(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${enhancedPrompt}`,
    schema: databaseSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as { tables: any[]; relationships: any[] };
  return {
    tables: Array.isArray(typedResult.tables) ? typedResult.tables : [],
    relationships: Array.isArray(typedResult.relationships)
      ? typedResult.relationships
      : [],
  };
}

/**
 * Enhanced: Generate Mermaid diagrams with context
 */
export async function generateMermaidDiagramsEnhanced(
  prompt: string,
  memory: ArchitectureMemoryService
) {
  const context = memory.getContextSummary();

  const diagramPrompt = `Generate comprehensive Mermaid diagrams for: ${prompt}

CONTEXT FROM PREVIOUS COMPONENTS:
${context}

CRITICAL: You MUST return a valid JSON object. Do not include any markdown code blocks, explanations, or text outside the JSON.

Create at least 4-5 detailed diagrams:
1. System Architecture Flowchart (showing all services/components and their interactions)
2. Database ER Diagram (showing all tables and relationships from the generated schema)
3. API Request Flow Sequence Diagram (showing typical request/response flow)
4. Deployment Architecture Diagram (showing infrastructure and deployment)
5. Data Flow Diagram (optional but recommended)

For each diagram:
- Use proper Mermaid syntax
- Make it visually clear and well-structured
- Include all major components from the context
- Use descriptive labels and styling
- Ensure the content is valid Mermaid code that can be rendered

IMPORTANT: Reference the actual components from the context (use real table names, service names, etc.)

${MERMAID_SYNTAX_GUIDELINES}

Generate complete, valid, context-aware Mermaid diagrams.`;

  const model = createGoogleModel();

  const mermaidDiagramsSchema = z.object({
    diagrams: z.array(
      z.object({
        type: z.enum([
          "flowchart",
          "er",
          "sequence",
          "class",
          "graph",
          "stateDiagram",
        ]),
        title: z.string(),
        description: z.string().optional(),
        content: z.string(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${diagramPrompt}`,
    schema: mermaidDiagramsSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as { diagrams: any[] };
  const diagrams = Array.isArray(typedResult.diagrams)
    ? typedResult.diagrams
    : [];

  // Filter and validate diagrams
  const validDiagrams = diagrams
    .filter(
      (diagram: any) =>
        diagram &&
        typeof diagram === "object" &&
        diagram.type &&
        diagram.title &&
        diagram.content &&
        typeof diagram.content === "string" &&
        diagram.content.trim().length > 0
    )
    .map((diagram: any) => ({
      type: diagram.type || "flowchart",
      title: diagram.title || "Untitled Diagram",
      description: diagram.description || "",
      content: diagram.content.trim(),
    }));

  if (validDiagrams.length === 0) {
    // Return fallback diagram
    return [
      {
        type: "flowchart" as const,
        title: "System Architecture",
        description: "High-level system architecture overview",
        content: `graph TB
    A[Client] -->|HTTPS| B[API Gateway]
    B -->|Auth| C[Auth Service]
    B --> D[Application Services]
    D --> E[(Database)]
    D --> F[(Cache)]
    
    style A fill:#00E8FF
    style B fill:#9D6CFF
    style D fill:#00E8FF
    style E fill:#336791`,
      },
    ];
  }

  return validDiagrams;
}

/**
 * Enhanced: Stream architecture generation with memory and quality validation
 */
export async function* streamArchitectureEnhanced(
  request: ArchitectureRequest
): AsyncGenerator<any, void, unknown> {
  const memory = new ArchitectureMemoryService();
  const qualityValidator = new QualityValidatorService();
  const planner = new ArchitecturePlannerService();

  try {
    // Determine which components to generate
    let selectedComponents = request.selectedComponents || [];

    // If no components selected, use the planner to determine relevant ones
    if (selectedComponents.length === 0) {
      const plan = await planner.planComponents(request.prompt);
      selectedComponents = plan.components;
      const projectName = plan.projectName;

      logger.info(
        { selectedComponents, projectName },
        "Dynamic plan determined"
      );

      // Yield project name metadata immediately
      yield { type: "metadata", data: { projectName } };
    }

    logger.info(
      {
        promptLength: request.prompt.length,
        selectedComponents: selectedComponents.length,
        components: selectedComponents,
      },
      "Starting enhanced architecture generation with memory"
    );

    const totalSteps = selectedComponents.length;
    let currentStep = 0;

    // Generate each selected component step by step
    for (const component of selectedComponents) {
      const stepNumber = currentStep + 1;
      const progress = Math.round((currentStep / totalSteps) * 100);

      yield {
        type: "progress",
        progress: progress,
        message: `Starting ${component}...`,
        currentStep: stepNumber,
        totalSteps: totalSteps,
        currentComponent: component,
      };

      try {
        switch (component) {
          case "systemArchitecture": {
            const systemArchStream = await streamSystemArchitectureEnhanced(
              request.prompt,
              memory
            );
            let systemArchitecture = "";

            for await (const chunk of systemArchStream.textStream) {
              systemArchitecture += chunk;
              yield {
                type: "systemArchitecture",
                data: systemArchitecture,
                progress: progress + Math.round((1 / totalSteps) * 50),
              };
            }

            // Store in memory for context
            memory.addComponent("systemArchitecture", systemArchitecture);

            yield {
              type: "systemArchitecture",
              data: systemArchitecture,
            };
            break;
          }

          case "apiRoutes": {
            const apiRoutes = await generateAPIRoutesEnhanced(
              request.prompt,
              memory
            );
            memory.addComponent("apiRoutes", apiRoutes);
            yield { type: "apiRoutes", data: apiRoutes };
            break;
          }

          case "databaseSchema": {
            const databaseSchema = await generateDatabaseSchemaEnhanced(
              request.prompt,
              memory
            );
            memory.addComponent("databaseSchema", databaseSchema);
            yield { type: "databaseSchema", data: databaseSchema };
            break;
          }

          case "mermaidDiagrams": {
            const mermaidDiagrams = await generateMermaidDiagramsEnhanced(
              request.prompt,
              memory
            );
            memory.addComponent("mermaidDiagrams", mermaidDiagrams);
            yield { type: "mermaidDiagrams", data: mermaidDiagrams };
            break;
          }

          case "productOverview":
          case "realTimeCommunication":
          case "securityArchitecture":
          case "scalabilityPerformance":
          case "deploymentStrategy":
          case "implementationPlan": {
            let promptFn;
            switch (component) {
              case "productOverview":
                promptFn = getEnhancedProductOverviewPrompt;
                break;
              case "realTimeCommunication":
                promptFn = getEnhancedRealTimePrompt;
                break;
              case "securityArchitecture":
                promptFn = getEnhancedSecurityPrompt;
                break;
              case "scalabilityPerformance":
                promptFn = getEnhancedScalabilityPrompt;
                break;
              case "deploymentStrategy":
                promptFn = getEnhancedDeploymentPrompt;
                break;
              case "implementationPlan":
                promptFn = getEnhancedImplementationPlanPrompt;
                break;
              default:
                promptFn = getEnhancedProductOverviewPrompt;
            }

            const enhancedPrompt = promptFn({
              userPrompt: request.prompt,
              context: memory.getContextSummary(),
            });

            const model = createGoogleModel();
            const resultStream = await streamText({
              model,
              prompt: enhancedPrompt,
              system: SYSTEM_INSTRUCTION,
              temperature: 0.7,
            });

            let content = "";
            for await (const chunk of resultStream.textStream) {
              content += chunk;
              yield {
                type: component,
                data: content,
                progress: progress + Math.round((1 / totalSteps) * 50),
              };
            }

            memory.addComponent(component, content);
            yield { type: component, data: content };
            break;
          }

          // Keep existing implementations for fileStructure and backendCode
          // (can be enhanced later)
        }

        currentStep++;
        const newProgress = Math.round((currentStep / totalSteps) * 100);

        yield {
          type: "stepComplete",
          component: component,
          stepNumber: stepNumber,
          totalSteps: totalSteps,
          message: `${component} complete`,
        };

        yield {
          type: "progress",
          progress: newProgress,
          message: `${component} complete`,
          currentStep: stepNumber,
          totalSteps: totalSteps,
        };
      } catch (componentError: any) {
        logger.error(
          { error: componentError, component },
          `Failed to generate ${component}`
        );
        yield {
          type: "stepError",
          component: component,
          message: `Failed to generate ${component}: ${
            componentError?.message || "Unknown error"
          }`,
        };
      }
    }

    // Quality validation
    const allComponents = {
      systemArchitecture: memory.getComponent("systemArchitecture"),
      apiRoutes: memory.getComponent("apiRoutes"),
      databaseSchema: memory.getComponent("databaseSchema"),
      mermaidDiagrams: memory.getComponent("mermaidDiagrams"),
    };

    const qualityReport = qualityValidator.calculateQualityScore(allComponents);

    yield {
      type: "quality",
      data: qualityReport,
      message: `Quality Score: ${qualityReport.score}/10`,
    };

    logger.info(
      {
        qualityScore: qualityReport.score,
        wordCount: qualityReport.wordCount,
        passesMinimum: qualityReport.passesMinimum,
      },
      "Quality validation complete"
    );

    // Complete
    yield {
      type: "complete",
      progress: 100,
      message: "Enhanced architecture generation complete!",
      totalSteps: totalSteps,
      completedSteps: currentStep,
      qualityScore: qualityReport.score,
      memoryStats: memory.getStats(),
    };

    logger.info("Enhanced architecture generation completed");
  } catch (error: any) {
    logger.error({ error }, "Failed to stream enhanced architecture");
    yield {
      type: "error",
      message: error.message || "Failed to generate architecture",
    };
  } finally {
    // Clean up memory
    memory.clear();
  }
}
