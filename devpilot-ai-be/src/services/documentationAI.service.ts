import { google } from "@ai-sdk/google";
import { generateObject, generateText } from "ai";
import { z } from "zod";
import { GEMINI_API_KEY, GEMINI_MODEL } from "../config";
import { logger } from "../utils/logger";
import { MERMAID_SYNTAX_GUIDELINES } from "../utils/enhancedPrompts";

// SYSTEM INSTRUCTION FOR DOCUMENTATION GENERATION
const DOCUMENTATION_SYSTEM_INSTRUCTION = `You are an expert technical writer and software architect.
Generate comprehensive, professional product documentation that is:
- Clear and well-structured
- Technically accurate
- User-friendly and accessible
- Complete with examples and explanations
- Visually appealing when rendered

Always provide detailed, actionable content with no placeholders or TODOs.`;

// GET API KEY (with quote handling)
function getApiKey(): string {
  const key = GEMINI_API_KEY;
  if (!key) {
    return "";
  }
  // Remove quotes if present
  if (key.startsWith('"') && key.endsWith('"')) {
    return key.slice(1, -1).trim();
  }
  return key.trim();
}

// CREATE GOOGLE MODEL
function createGoogleModel() {
  const apiKey = getApiKey();
  if (!apiKey || apiKey === "") {
    logger.error("GEMINI_API_KEY is not configured");
    throw new Error(
      "GEMINI_API_KEY is not configured. Please set it in your .env file."
    );
  }

  // Set environment variable for AI SDK (it may check this)
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;
  }

  try {
    const model = google(GEMINI_MODEL || "gemini-1.5-flash", {
      apiKey: apiKey,
    });

    if (!model) {
      throw new Error("Failed to create Google model instance");
    }

    return model;
  } catch (error: any) {
    logger.error(
      {
        error: error?.message || error,
        hasApiKey: !!apiKey,
        apiKeyLength: apiKey?.length || 0,
        model: GEMINI_MODEL || "gemini-1.5-flash",
      },
      "Failed to create Google model"
    );
    throw new Error(
      `Failed to initialize Google AI model: ${
        error?.message || "Unknown error"
      }. Please check your GEMINI_API_KEY.`
    );
  }
}

// PRODUCT OVERVIEW GENERATION
export async function generateProductOverview(codebaseAnalysis: any) {
  const prompt = `Analyze this codebase and generate a comprehensive product overview:

Codebase Analysis:
${JSON.stringify(codebaseAnalysis, null, 2)}

Generate a product overview that includes:
1. Product name and tagline
2. What problem does it solve?
3. Target audience
4. Key value propositions
5. High-level feature list

Format as professional markdown with clear sections.`;

  const result = await generateText({
    model: createGoogleModel(),
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info("Generated product overview");
  return result.text;
}

// CORE FEATURES DOCUMENTATION
export async function generateFeatureDocumentation(features: any[]) {
  const featureSchema = z.object({
    features: z.array(
      z.object({
        name: z.string().describe("Feature name"),
        description: z.string().describe("Detailed feature description"),
        capabilities: z
          .array(z.string())
          .describe("List of specific capabilities"),
        technicalDetails: z.string().describe("How it works technically"),
        useCases: z
          .array(z.string())
          .describe("Common use cases for this feature"),
      })
    ),
  });

  const prompt = `Document these features in detail:

Features:
${JSON.stringify(features, null, 2)}

For each feature, provide:
- Name
- Detailed description
- Specific capabilities
- Technical implementation details
- Common use cases`;

  const result = await generateObject({
    model: createGoogleModel(),
    schema: featureSchema,
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info(
    { count: result.object.features.length },
    "Generated feature documentation"
  );
  return result.object.features;
}

// ARCHITECTURE DIAGRAMS GENERATION
export async function generateArchitectureDiagrams(architecture: any) {
  const diagramSchema = z.object({
    diagrams: z.array(
      z.object({
        type: z
          .enum(["system", "sequence", "erd", "flowchart", "component"])
          .describe("Type of diagram"),
        title: z.string().describe("Diagram title"),
        description: z.string().describe("What the diagram shows"),
        code: z.string().describe("Mermaid diagram code"),
      })
    ),
  });

  const prompt = `Generate Mermaid diagrams for this system architecture:

Architecture:
${JSON.stringify(architecture, null, 2)}

Create the following diagrams:
1. System Architecture (graph TB) - showing main components and their relationships
2. Database ERD (erDiagram) - if database schema is available
3. Request Flow Sequence (sequenceDiagram) - showing typical request/response flow

${MERMAID_SYNTAX_GUIDELINES}

Ensure all Mermaid syntax is valid and renders correctly.`;

  const result = await generateObject({
    model: createGoogleModel(),
    schema: diagramSchema,
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info(
    { count: result.object.diagrams.length },
    "Generated architecture diagrams"
  );
  return result.object.diagrams;
}

// WORKFLOW DIAGRAMS GENERATION
export async function generateWorkflowDiagrams(workflows: any[]) {
  const workflowSchema = z.object({
    workflows: z.array(
      z.object({
        name: z.string().describe("Workflow name"),
        description: z.string().describe("What this workflow accomplishes"),
        diagram: z.string().describe("Mermaid sequence diagram code"),
        steps: z.array(z.string()).describe("Step-by-step explanation"),
      })
    ),
  });

  const prompt = `Generate workflow sequence diagrams for these processes:

Workflows:
${JSON.stringify(workflows, null, 2)}

For each workflow, create:
- Name and description
- Mermaid sequence diagram showing the flow
- Step-by-step explanation

${MERMAID_SYNTAX_GUIDELINES}

Use proper Mermaid sequenceDiagram syntax.`;

  const result = await generateObject({
    model: createGoogleModel(),
    schema: workflowSchema,
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info(
    { count: result.object.workflows.length },
    "Generated workflow diagrams"
  );
  return result.object.workflows;
}

// DATA MODELS DOCUMENTATION
export async function generateDataModelDocs(prismaSchema: string) {
  const prompt = `Document this Prisma database schema:

\`\`\`prisma
${prismaSchema}
\`\`\`

Generate comprehensive documentation that includes:
1. Overview of the data model
2. For each model:
   - Purpose and description
   - Key fields and their meanings
   - Relationships to other models
   - Indexes and performance considerations
3. Enums and their usage

Format as clear, professional markdown.`;

  const result = await generateText({
    model: createGoogleModel(),
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info("Generated data model documentation");
  return result.text;
}

// API REFERENCE DOCUMENTATION
export async function generateAPIReference(routes: any[]) {
  const prompt = `Generate API reference documentation for these endpoints:

Routes:
${JSON.stringify(routes, null, 2)}

For each endpoint, document:
- HTTP method and path
- Description
- Request parameters/body
- Response format
- Example request/response
- Error codes

Format as clear, professional markdown with code examples.`;

  const result = await generateText({
    model: createGoogleModel(),
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info("Generated API reference documentation");
  return result.text;
}

// USE CASES GENERATION
export async function generateUseCases(features: any[]) {
  const useCaseSchema = z.object({
    useCases: z.array(
      z.object({
        title: z.string().describe("Use case title"),
        scenario: z.string().describe("Detailed scenario description"),
        actors: z.array(z.string()).describe("Who is involved"),
        steps: z.array(z.string()).describe("Steps in the use case"),
        outcome: z.string().describe("Expected outcome"),
      })
    ),
  });

  const prompt = `Generate realistic use cases for this product based on its features:

Features:
${JSON.stringify(features, null, 2)}

Create 3-5 comprehensive use cases that demonstrate:
- Different user types
- Various scenarios
- Key features in action
- Real-world applications`;

  const result = await generateObject({
    model: createGoogleModel(),
    schema: useCaseSchema,
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info({ count: result.object.useCases.length }, "Generated use cases");
  return result.object.useCases;
}

// TECHNICAL ARCHITECTURE DOCUMENTATION
export async function generateTechnicalArchitecture(analysis: any) {
  const prompt = `Generate technical architecture documentation for this system:

System Analysis:
${JSON.stringify(analysis, null, 2)}

Document:
1. System architecture overview
2. Component breakdown
3. Technology stack and rationale
4. Data flow and processing
5. Integration points
6. Scalability considerations
7. Security architecture

Format as comprehensive, professional markdown.`;

  const result = await generateText({
    model: createGoogleModel(),
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info("Generated technical architecture documentation");
  return result.text;
}

// TECH STACK DOCUMENTATION
export async function generateTechStackDocs(packageJson: any, analysis: any) {
  const techStackSchema = z.object({
    categories: z.array(
      z.object({
        category: z.string().describe("Technology category"),
        technologies: z.array(
          z.object({
            name: z.string().describe("Technology name"),
            purpose: z.string().describe("What it's used for"),
            version: z.string().optional().describe("Version if available"),
          })
        ),
      })
    ),
  });

  const prompt = `Analyze and document the technology stack:

Package.json:
${JSON.stringify(packageJson, null, 2)}

System Analysis:
${JSON.stringify(analysis, null, 2)}

Categorize and document all technologies used:
- Backend Framework
- AI & Machine Learning
- Databases
- Authentication & Security
- Validation & Schemas
- External Integrations
- Utilities
- Development Tools`;

  const result = await generateObject({
    model: createGoogleModel(),
    schema: techStackSchema,
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info(
    { categories: result.object.categories.length },
    "Generated tech stack documentation"
  );
  return result.object.categories;
}

// SECURITY FEATURES DOCUMENTATION
export async function generateSecurityDocs(analysis: any) {
  const prompt = `Document the security features of this system:

System Analysis:
${JSON.stringify(analysis, null, 2)}

Document:
1. Authentication mechanisms
2. Authorization and access control
3. API security (rate limiting, CORS, etc.)
4. Data security and encryption
5. Security best practices implemented
6. Vulnerability protection

Format as clear, professional markdown.`;

  const result = await generateText({
    model: createGoogleModel(),
    system: DOCUMENTATION_SYSTEM_INSTRUCTION,
    prompt,
  });

  logger.info("Generated security documentation");
  return result.text;
}

// PROMPT-BASED DOCUMENTATION GENERATION
export async function generateDocumentationFromPrompt(
  userPrompt: string,
  type: string,
  options?: any
) {
  const comprehensiveSchema = z.object({
    productOverview: z.string().describe("Comprehensive product overview"),
    coreFeatures: z.array(
      z.object({
        name: z.string(),
        description: z.string(),
        capabilities: z.array(z.string()),
      })
    ),
    technicalArchitecture: z
      .string()
      .describe("Technical architecture details"),
    architectureDiagrams: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          code: z.string().describe("Mermaid diagram code"),
        })
      )
      .optional(),
    dataModels: z.string().optional(),
    apiReference: z.string().optional(),
    workflows: z
      .array(
        z.object({
          name: z.string(),
          description: z.string(),
          diagram: z.string().describe("Mermaid sequence diagram"),
        })
      )
      .optional(),
    useCases: z
      .array(
        z.object({
          title: z.string(),
          scenario: z.string(),
        })
      )
      .optional(),
    techStack: z
      .array(
        z.object({
          category: z.string(),
          technologies: z.array(
            z.object({
              name: z.string(),
              purpose: z.string(),
            })
          ),
        })
      )
      .optional(),
    securityFeatures: z.string().optional(),
  });

  const productOverviewSchema = z.object({
    productOverview: z.string(),
    coreFeatures: z.array(
      z.object({
        name: z.string(),
        description: z.string(),
        capabilities: z.array(z.string()),
      })
    ),
    useCases: z.array(
      z.object({
        title: z.string(),
        scenario: z.string(),
      })
    ),
  });

  const technicalArchitectureSchema = z.object({
    technicalArchitecture: z.string(),
    architectureDiagrams: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        code: z.string(),
      })
    ),
    techStack: z.array(
      z.object({
        category: z.string(),
        technologies: z.array(
          z.object({
            name: z.string(),
            purpose: z.string(),
          })
        ),
      })
    ),
  });

  const apiReferenceSchema = z.object({
    apiReference: z.string(),
  });

  const developerGuideSchema = z.object({
    dataModels: z.string(),
    apiReference: z.string(),
    workflows: z.array(
      z.object({
        name: z.string(),
        description: z.string(),
        diagram: z.string(),
      })
    ),
  });

  // Select schema based on type
  let schema: z.ZodTypeAny = comprehensiveSchema;
  if (type === "PRODUCT_OVERVIEW") {
    schema = productOverviewSchema;
  } else if (type === "TECHNICAL_ARCHITECTURE") {
    schema = technicalArchitectureSchema;
  } else if (type === "API_REFERENCE") {
    schema = apiReferenceSchema;
  } else if (type === "DEVELOPER_GUIDE") {
    schema = developerGuideSchema;
  }

  const systemPrompt = `${DOCUMENTATION_SYSTEM_INSTRUCTION}

Based on the user's description, generate comprehensive documentation. 
${
  options?.includeDiagrams !== false
    ? "Include Mermaid diagrams where appropriate."
    : ""
}
${options?.includeUseCases !== false ? "Include realistic use cases." : ""}
${options?.includeWorkflows !== false ? "Include workflow diagrams." : ""}
${
  options?.includeTechStack !== false
    ? "Include technology stack information."
    : ""
}

${MERMAID_SYNTAX_GUIDELINES}

Be creative and detailed. Generate realistic, professional documentation that could be used for a real product.`;

  const userPromptText = `Generate ${type} documentation for the following system:

${userPrompt}

Generate comprehensive, professional documentation that includes all relevant sections based on the documentation type.`;

  try {
    const model = createGoogleModel();
    logger.debug(
      { type, modelName: GEMINI_MODEL || "gemini-1.5-flash" },
      "Creating Google model for documentation generation"
    );

    const result = await generateObject({
      model,
      schema,
      system: systemPrompt,
      prompt: userPromptText,
    });

    logger.info(
      { type, hasResult: !!result.object },
      "Generated documentation from prompt"
    );
    return result.object;
  } catch (error: any) {
    logger.error(
      {
        error: error?.message || error,
        errorName: error?.name,
        type,
        promptLength: userPrompt.length,
      },
      "Failed to generate documentation from prompt"
    );

    // Provide more helpful error messages
    if (
      error?.name === "AI_LoadAPIKeyError" ||
      error?.message?.includes("API key")
    ) {
      throw new Error(
        "GEMINI_API_KEY is not configured or invalid. Please check your .env file."
      );
    }

    throw error;
  }
}
