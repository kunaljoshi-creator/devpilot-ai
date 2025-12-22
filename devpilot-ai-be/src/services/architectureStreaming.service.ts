import { streamText, generateJSON } from "./llm.service";
import {
  ArchitectureRequest,
  ApiRoute,
  DatabaseSchema,
  MermaidDiagram,
  FileStructure,
  BackendCodeTemplate,
} from "../interfaces";
import { logger } from "../utils/logger";
import { MERMAID_SYNTAX_GUIDELINES } from "../utils/enhancedPrompts";

const SYSTEM_INSTRUCTION = `You are an expert software architect working at a top-tier SaaS company. 
Generate comprehensive, production-ready system architectures that are:
- Well-structured and professional
- Complete with all required details
- Following industry best practices
- Ready for implementation
- Visually appealing when rendered

Always provide detailed, actionable outputs with no placeholders or TODOs.`;

export type StreamEventType =
  | "systemArchitecture"
  | "apiRoutes"
  | "databaseSchema"
  | "mermaidDiagrams"
  | "fileStructure"
  | "backendCode"
  | "progress"
  | "error"
  | "complete";

export interface StreamEvent {
  type: StreamEventType;
  data?: any;
  progress?: number;
  message?: string;
}

/**
 * Generate architecture with streaming support
 */
export async function* generateArchitectureStream(
  request: ArchitectureRequest
): AsyncGenerator<StreamEvent, void, unknown> {
  try {
    logger.info(
      { promptLength: request.prompt.length },
      "Starting streaming architecture generation"
    );

    const totalSteps = 6;
    let currentStep = 0;

    // Step 1: System Architecture
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating system architecture...",
    };
    const systemArchitectureGenerator = generateSystemArchitectureStream(
      request.prompt
    );
    let systemArchitecture = "";
    for await (const chunk of systemArchitectureGenerator) {
      systemArchitecture += chunk;
      yield { type: "systemArchitecture", data: systemArchitecture };
    }
    currentStep++;
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "System architecture complete",
    };

    // Step 2: API Routes
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating API routes...",
    };
    const apiRoutes = await generateAPIRoutes(request.prompt);
    currentStep++;
    yield { type: "apiRoutes", data: apiRoutes };
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "API routes complete",
    };

    // Step 3: Database Schema
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating database schema...",
    };
    const databaseSchema = await generateDatabaseSchema(request.prompt);
    currentStep++;
    yield { type: "databaseSchema", data: databaseSchema };
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Database schema complete",
    };

    // Step 4: Mermaid Diagrams
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating diagrams...",
    };
    const mermaidDiagrams = await generateMermaidDiagrams(request.prompt);
    currentStep++;
    yield { type: "mermaidDiagrams", data: mermaidDiagrams };
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Diagrams complete",
    };

    // Step 5: File Structure
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating file structure...",
    };
    const fileStructure = await generateFileStructure(request.prompt);
    currentStep++;
    yield { type: "fileStructure", data: fileStructure };
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "File structure complete",
    };

    // Step 6: Backend Code
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Generating backend code...",
    };
    const backendCode = await generateBackendCode(request.prompt);
    currentStep++;
    yield { type: "backendCode", data: backendCode };
    yield {
      type: "progress",
      progress: Math.round((currentStep / totalSteps) * 100),
      message: "Backend code complete",
    };

    // Complete
    yield {
      type: "complete",
      progress: 100,
      message: "Architecture generation complete!",
    };
    logger.info("Streaming architecture generation completed");
  } catch (error: any) {
    logger.error({ error }, "Failed to stream architecture");
    yield {
      type: "error",
      message: error.message || "Failed to generate architecture",
    };
  }
}

async function* generateSystemArchitectureStream(
  userPrompt: string
): AsyncGenerator<string, void, unknown> {
  const architecturePrompt = `Generate a comprehensive, well-formatted system architecture document for: ${userPrompt}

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

  for await (const chunk of streamText(
    architecturePrompt,
    SYSTEM_INSTRUCTION,
    0.7
  )) {
    yield chunk;
  }
}

async function generateAPIRoutes(prompt: string): Promise<ApiRoute[]> {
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

Return as a JSON array. Example structure:
[
  {
    "method": "POST",
    "path": "/api/v1/users",
    "description": "Create a new user account. Requires email, password, and name. Returns the created user object with generated ID.",
    "requestBody": {
      "email": "string (required, must be valid email)",
      "password": "string (required, min 8 characters)",
      "name": "string (required)",
      "role": "string (optional, default: 'user')"
    },
    "responseBody": {
      "id": "string (UUID)",
      "email": "string",
      "name": "string",
      "role": "string",
      "createdAt": "string (ISO 8601)"
    }
  }
]

Generate comprehensive API routes - ensure all major features are covered.`;

  const result = await generateJSON<ApiRoute[]>(apiPrompt, {
    type: "array",
    items: {
      type: "object",
      properties: {
        method: { type: "string" },
        path: { type: "string" },
        description: { type: "string" },
        requestBody: { type: "object" },
        responseBody: { type: "object" },
      },
      required: ["method", "path", "description"],
    },
  });

  return Array.isArray(result) ? result : [];
}

async function generateDatabaseSchema(prompt: string): Promise<DatabaseSchema> {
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

Return as JSON with this exact structure:
{
  "tables": [
    {
      "name": "users",
      "columns": [
        {
          "name": "id",
          "type": "UUID",
          "nullable": false,
          "primaryKey": true
        },
        {
          "name": "email",
          "type": "VARCHAR(255)",
          "nullable": false
        },
        {
          "name": "password_hash",
          "type": "VARCHAR(255)",
          "nullable": false
        },
        {
          "name": "created_at",
          "type": "TIMESTAMP",
          "nullable": false
        }
      ],
      "indexes": [
        {
          "name": "idx_users_email",
          "columns": ["email"],
          "unique": true
        }
      ]
    }
  ],
  "relationships": [
    {
      "from": "users",
      "to": "orders",
      "type": "one-to-many"
    }
  ]
}

Generate a complete schema with all necessary tables and relationships.`;

  const result = await generateJSON<DatabaseSchema>(schemaPrompt);

  return {
    tables: Array.isArray(result?.tables) ? result.tables : [],
    relationships: Array.isArray(result?.relationships)
      ? result.relationships
      : [],
  };
}

async function generateMermaidDiagrams(
  prompt: string
): Promise<MermaidDiagram[]> {
  const diagramPrompt = `Generate comprehensive Mermaid diagrams for: ${prompt}

CRITICAL: You MUST return a valid JSON array. Do not include any markdown code blocks, explanations, or text outside the JSON.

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

IMPORTANT FORMATTING RULES:
- Return ONLY a JSON array, no other text
- Each diagram must have: "type", "title", and "content" fields
- The "content" field must contain valid Mermaid syntax
- Use double quotes for all strings
- Escape newlines in content as \\n

${MERMAID_SYNTAX_GUIDELINES}

Example of CORRECT format:
[
  {
    "type": "flowchart",
    "title": "System Architecture Overview",
    "content": "graph TB\\n    A[Client] --> B[API Gateway]\\n    B --> C[Service 1]\\n    C --> D[Database]"
  },
  {
    "type": "er",
    "title": "Database Schema",
    "content": "erDiagram\\n    USERS ||--o{ ORDERS : places\\n    ORDERS ||--|{ ORDER_ITEMS : contains"
  }
]

Generate complete, valid Mermaid diagrams. Return ONLY the JSON array.`;

  const schema = {
    type: "array",
    items: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: [
            "flowchart",
            "er",
            "sequence",
            "class",
            "graph",
            "stateDiagram",
          ],
        },
        title: { type: "string" },
        content: { type: "string" },
      },
      required: ["type", "title", "content"],
    },
  };

  try {
    const result = await generateJSON<MermaidDiagram[]>(diagramPrompt, schema);

    // Validate and clean the result
    if (!Array.isArray(result)) {
      logger.warn(
        "Mermaid diagrams result is not an array, returning empty array"
      );
      return [];
    }

    // Filter out invalid diagrams and ensure content exists
    const validDiagrams = result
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

    logger.info({ count: validDiagrams.length }, "Generated Mermaid diagrams");

    // If no valid diagrams were generated, create a simple fallback diagram
    if (validDiagrams.length === 0) {
      logger.warn("No valid diagrams generated, creating fallback diagram");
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
  } catch (error: any) {
    logger.error(
      { error: error.message },
      "Failed to generate Mermaid diagrams"
    );
    // Return a fallback diagram instead of empty array
    return [
      {
        type: "flowchart" as const,
        title: "System Architecture (Fallback)",
        content: `graph TB
    A[Client] --> B[API Gateway]
    B --> C[Application Server]
    C --> D[Database]
    
    style A fill:#00E8FF
    style B fill:#9D6CFF
    style C fill:#00E8FF
    style D fill:#9D6CFF`,
      },
    ];
  }
}

async function generateFileStructure(prompt: string): Promise<FileStructure> {
  const structurePrompt = `Generate a professional, production-ready file/folder structure for: ${prompt}

Requirements:
- Follow best practices for the chosen technology stack
- Include all necessary directories
- Show key configuration files
- Include test directories
- Show documentation files
- Use proper naming conventions

Return as JSON with this structure:
{
  "root": "project-name",
  "directories": [
    {
      "name": "src",
      "path": "src",
      "children": [
        {
          "name": "controllers",
          "path": "src/controllers"
        },
        {
          "name": "services",
          "path": "src/services"
        }
      ]
    },
    {
      "name": "tests",
      "path": "tests"
    }
  ],
  "files": [
    {
      "name": "package.json",
      "path": "package.json",
      "type": "config"
    },
    {
      "name": "README.md",
      "path": "README.md",
      "type": "documentation"
    }
  ]
}

Generate a complete, realistic file structure.`;

  const result = await generateJSON<FileStructure>(structurePrompt);

  return {
    root: result?.root || "project",
    directories: Array.isArray(result?.directories) ? result.directories : [],
    files: Array.isArray(result?.files) ? result.files : [],
  };
}

async function generateBackendCode(
  prompt: string
): Promise<BackendCodeTemplate[]> {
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

For each file, return:
{
  "filePath": "src/server.ts",
  "language": "typescript",
  "description": "Main Express server setup with middleware and route configuration",
  "content": "complete, production-ready code here"
}

Return as JSON array. All code must be complete and functional.`;

  const result = await generateJSON<BackendCodeTemplate[]>(codePrompt);
  return Array.isArray(result) ? result : [];
}

/**
 * Architecture Streaming Service Class
 */
export class ArchitectureStreamingService {
  /**
   * Generate architecture with streaming support
   */
  public async *generateArchitectureStream(
    request: ArchitectureRequest
  ): AsyncGenerator<StreamEvent, void, unknown> {
    yield* generateArchitectureStream(request);
  }
}
