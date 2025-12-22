import { google } from "@ai-sdk/google";
import { streamText, generateObject } from "ai";
import { z } from "zod";
import { GEMINI_API_KEY, GEMINI_MODEL } from "../config";
import { ArchitectureRequest, ArchitectureComponent } from "../interfaces";
import { logger } from "../utils/logger";
import { MERMAID_SYNTAX_GUIDELINES } from "../utils/enhancedPrompts";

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

const SYSTEM_INSTRUCTION = `You are an expert software architect working at a top-tier SaaS company. 
Generate comprehensive, production-ready system architectures that are:
- Well-structured and professional
- Complete with all required details
- Following industry best practices
- Ready for implementation
- Visually appealing when rendered

Always provide detailed, actionable outputs with no placeholders or TODOs.`;

/**
 * Stream system architecture using AI SDK
 */
export async function streamSystemArchitecture(prompt: string) {
  const architecturePrompt = `Generate a comprehensive, well-formatted system architecture document for: ${prompt}

Requirements:
1. Use clear markdown formatting with proper headings (##, ###)
2. Include all sections below with detailed content
3. Be specific and actionable - no vague descriptions
4. Use bullet points and structured lists for readability
5. Include technology recommendations with justifications

Required Sections:
## System Architecture Overview
- High-level description of the system
- Core business objectives
- Key architectural decisions

## Technology Stack
- Frontend technologies (with versions if relevant)
- Backend technologies
- Database choices
- Infrastructure tools
- DevOps tools
- Justification for each choice

## Architecture Pattern
- Pattern used (microservices, monolith, serverless, etc.)
- Service decomposition (if applicable)
- Communication patterns
- Data flow

## Core Components
- List all major components/services
- Purpose of each component
- Interactions between components

## Infrastructure & Deployment
- Hosting strategy
- Scalability approach
- High availability setup
- Monitoring and logging

## Security Considerations
- Authentication strategy
- Authorization approach
- Data protection
- API security
- Compliance considerations

## Scalability & Performance
- Scaling strategy (horizontal/vertical)
- Performance optimization techniques
- Caching strategy
- Load balancing approach

Format the response as clean markdown that will render beautifully in a UI.`;

  const model = createGoogleModel();

  const result = await streamText({
    model,
    prompt: architecturePrompt,
    system: SYSTEM_INSTRUCTION,
    temperature: 0.7,
  });

  return result;
}

/**
 * Generate API routes using AI SDK
 */
export async function generateAPIRoutesWithAISDK(prompt: string) {
  const apiPrompt = `Generate a comprehensive REST API specification for: ${prompt}

Requirements:
- Generate at least 10-15 API endpoints covering all major functionality
- Include CRUD operations for all entities
- Add authentication endpoints
- Include search/filter endpoints where relevant
- Each endpoint must have complete information

For each route, provide:
- HTTP method (GET, POST, PUT, DELETE, PATCH)
- Path/endpoint (use RESTful conventions)
- Clear, detailed description
- Request body schema (if applicable) - include all fields with types
- Response body schema - include all fields with types
- Authentication requirements (if any)

Generate comprehensive API routes - ensure all major features are covered.`;

  const model = createGoogleModel();

  const apiRoutesSchema = z.object({
    routes: z.array(
      z.object({
        method: z.string(),
        path: z.string(),
        description: z.string(),
        requestBody: z.any().optional(),
        responseBody: z.any().optional(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${apiPrompt}`,
    schema: apiRoutesSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as { routes: any[] };
  return Array.isArray(typedResult.routes) ? typedResult.routes : [];
}

/**
 * Generate database schema using AI SDK
 */
export async function generateDatabaseSchemaWithAISDK(prompt: string) {
  const schemaPrompt = `Generate a complete, production-ready database schema for: ${prompt}

Requirements:
- Design at least 5-8 core tables covering all major entities
- Include proper relationships (one-to-one, one-to-many, many-to-many)
- Use appropriate data types
- Include indexes for performance
- Add proper constraints
- Include audit fields (createdAt, updatedAt) where relevant

For each table, provide:
- Table name (plural, snake_case)
- All columns with:
  - Column name (snake_case)
  - Data type (e.g., UUID, VARCHAR(255), INTEGER, TIMESTAMP, BOOLEAN, TEXT)
  - Nullable (true/false)
  - Primary key indicator
  - Foreign key relationships (if any)
- Indexes for frequently queried columns

Generate a complete schema with all necessary tables and relationships.`;

  const model = createGoogleModel();

  const databaseSchema = z.object({
    tables: z.array(
      z.object({
        name: z.string(),
        columns: z.array(
          z.object({
            name: z.string(),
            type: z.string(),
            nullable: z.boolean().optional(),
            primaryKey: z.boolean().optional(),
            foreignKey: z.string().optional(),
          })
        ),
        indexes: z
          .array(
            z.object({
              name: z.string(),
              columns: z.array(z.string()),
              unique: z.boolean().optional(),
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
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${schemaPrompt}`,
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
 * Generate Mermaid diagrams using AI SDK
 */
export async function generateMermaidDiagramsWithAISDK(prompt: string) {
  const diagramPrompt = `Generate comprehensive Mermaid diagrams for: ${prompt}

CRITICAL: You MUST return a valid JSON object. Do not include any markdown code blocks, explanations, or text outside the JSON.

Create at least 3-4 diagrams:
1. System Architecture Flowchart (showing all services/components and their interactions)
2. Database ER Diagram (showing all tables and relationships)
3. API Request Flow Sequence Diagram (optional but recommended)
4. Deployment Architecture Diagram (optional)

For each diagram:
- Use proper Mermaid syntax
- Make it visually clear and well-structured
- Include all major components
- Use descriptive labels
- Ensure the content is valid Mermaid code that can be rendered

${MERMAID_SYNTAX_GUIDELINES}

Generate complete, valid Mermaid diagrams.`;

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
      content: diagram.content.trim(),
    }));

  if (validDiagrams.length === 0) {
    // Return fallback diagram
    return [
      {
        type: "flowchart" as const,
        title: "System Architecture",
        content: `graph TB
    A[Client] --> B[API Gateway]
    B --> C[Application Server]
    C --> D[Database]
    C --> E[Cache]
    B --> F[Authentication Service]
    
    style A fill:#00E8FF
    style B fill:#9D6CFF
    style C fill:#00E8FF
    style D fill:#9D6CFF`,
      },
    ];
  }

  return validDiagrams;
}

/**
 * Generate file structure using AI SDK
 */
export async function generateFileStructureWithAISDK(prompt: string) {
  const structurePrompt = `Generate a professional, production-ready file/folder structure for: ${prompt}

Requirements:
- Follow best practices for the chosen technology stack
- Include all necessary directories
- Show key configuration files
- Include test directories
- Show documentation files
- Use proper naming conventions

Generate a complete, realistic file structure.`;

  const model = createGoogleModel();

  const fileStructureSchema = z.object({
    root: z.string(),
    directories: z.array(
      z.object({
        name: z.string(),
        path: z.string().optional(),
        children: z.array(z.any()).optional(),
      })
    ),
    files: z.array(
      z.object({
        name: z.string(),
        path: z.string().optional(),
        type: z.string().optional(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${structurePrompt}`,
    schema: fileStructureSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as {
    root: string;
    directories: any[];
    files: any[];
  };
  return {
    root: typedResult.root || "project",
    directories: Array.isArray(typedResult.directories)
      ? typedResult.directories
      : [],
    files: Array.isArray(typedResult.files) ? typedResult.files : [],
  };
}

/**
 * Generate backend code using AI SDK
 */
export async function generateBackendCodeWithAISDK(prompt: string) {
  const codePrompt = `Generate production-ready backend code templates for: ${prompt}

Requirements:
- Generate at least 5-7 key files
- Include complete, runnable code (no TODOs or placeholders)
- Follow best practices and modern patterns
- Include proper error handling
- Add comments for clarity
- Use appropriate language/framework

Generate these files:
1. Main server/application entry point
2. Database configuration/model
3. API route handlers (2-3 key routes)
4. Service layer (business logic)
5. Middleware (authentication/validation)
6. Configuration file
7. Environment setup file

For each file, provide complete, production-ready code.`;

  const model = createGoogleModel();

  const backendCodeSchema = z.object({
    files: z.array(
      z.object({
        filePath: z.string(),
        language: z.string(),
        description: z.string().optional(),
        content: z.string(),
      })
    ),
  });

  const result = await generateObject({
    model,
    prompt: `${SYSTEM_INSTRUCTION}\n\n${codePrompt}`,
    schema: backendCodeSchema,
    temperature: 0.7,
  });

  const typedResult = result.object as { files: any[] };
  return Array.isArray(typedResult.files) ? typedResult.files : [];
}

/**
 * Get all available components
 */
const ALL_COMPONENTS: ArchitectureComponent[] = [
  "systemArchitecture",
  "apiRoutes",
  "databaseSchema",
  "mermaidDiagrams",
  "fileStructure",
  "backendCode",
];

/**
 * Get component display name
 */
function getComponentDisplayName(component: ArchitectureComponent): string {
  const names: Record<ArchitectureComponent, string> = {
    systemArchitecture: "System Architecture",
    apiRoutes: "API Routes",
    databaseSchema: "Database Schema",
    mermaidDiagrams: "Mermaid Diagrams",
    fileStructure: "File Structure",
    backendCode: "Backend Code",
  };
  return names[component] || component;
}

/**
 * Stream architecture generation using AI SDK with component selection
 */
export async function* streamArchitectureWithAISDK(
  request: ArchitectureRequest
): AsyncGenerator<any, void, unknown> {
  try {
    // Determine which components to generate
    const selectedComponents =
      request.selectedComponents && request.selectedComponents.length > 0
        ? request.selectedComponents
        : ALL_COMPONENTS; // Generate all if none specified

    logger.info(
      {
        promptLength: request.prompt.length,
        selectedComponents: selectedComponents.length,
        components: selectedComponents,
      },
      "Starting AI SDK streaming architecture generation"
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
        message: `Starting ${getComponentDisplayName(component)}...`,
        currentStep: stepNumber,
        totalSteps: totalSteps,
        currentComponent: component,
      };

      yield {
        type: "stepStart",
        component: component,
        stepNumber: stepNumber,
        totalSteps: totalSteps,
        message: `Generating ${getComponentDisplayName(component)}...`,
      };

      try {
        switch (component) {
          case "systemArchitecture": {
            const systemArchStream = await streamSystemArchitecture(
              request.prompt
            );
            let systemArchitecture = "";

            for await (const chunk of systemArchStream.textStream) {
              systemArchitecture += chunk;
              yield {
                type: "systemArchitecture",
                data: systemArchitecture,
                progress: progress + Math.round((1 / totalSteps) * 50), // 50% of this step
              };
            }

            yield {
              type: "systemArchitecture",
              data: systemArchitecture,
            };
            break;
          }

          case "apiRoutes": {
            const apiRoutes = await generateAPIRoutesWithAISDK(request.prompt);
            yield { type: "apiRoutes", data: apiRoutes };
            break;
          }

          case "databaseSchema": {
            const databaseSchema = await generateDatabaseSchemaWithAISDK(
              request.prompt
            );
            yield { type: "databaseSchema", data: databaseSchema };
            break;
          }

          case "mermaidDiagrams": {
            const mermaidDiagrams = await generateMermaidDiagramsWithAISDK(
              request.prompt
            );
            yield { type: "mermaidDiagrams", data: mermaidDiagrams };
            break;
          }

          case "fileStructure": {
            const fileStructure = await generateFileStructureWithAISDK(
              request.prompt
            );
            yield { type: "fileStructure", data: fileStructure };
            break;
          }

          case "backendCode": {
            const backendCode = await generateBackendCodeWithAISDK(
              request.prompt
            );
            yield { type: "backendCode", data: backendCode };
            break;
          }
        }

        currentStep++;
        const newProgress = Math.round((currentStep / totalSteps) * 100);

        yield {
          type: "stepComplete",
          component: component,
          stepNumber: stepNumber,
          totalSteps: totalSteps,
          message: `${getComponentDisplayName(component)} complete`,
        };

        yield {
          type: "progress",
          progress: newProgress,
          message: `${getComponentDisplayName(component)} complete`,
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
          message: `Failed to generate ${getComponentDisplayName(component)}: ${
            componentError.message
          }`,
        };
        // Continue with next component instead of failing completely
      }
    }

    // Complete
    yield {
      type: "complete",
      progress: 100,
      message: "Architecture generation complete!",
      totalSteps: totalSteps,
      completedSteps: currentStep,
    };
    logger.info("AI SDK streaming architecture generation completed");
  } catch (error: any) {
    logger.error({ error }, "Failed to stream architecture with AI SDK");
    yield {
      type: "error",
      message: error.message || "Failed to generate architecture",
    };
  }
}
