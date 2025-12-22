// ARCHITECTURE INTERFACES
export type ArchitectureComponent =
  | "systemArchitecture"
  | "apiRoutes"
  | "databaseSchema"
  | "mermaidDiagrams"
  | "fileStructure"
  | "backendCode"
  | "productOverview"
  | "realTimeCommunication"
  | "securityArchitecture"
  | "scalabilityPerformance"
  | "deploymentStrategy"
  | "implementationPlan";

export interface ArchitectureRequest {
  prompt: string;
  selectedComponents?: ArchitectureComponent[]; // Components to generate (if empty, generate all)
  options?: {
    includeAuthentication?: boolean;
    includeCaching?: boolean;
    includeRateLimiting?: boolean;
    preferredDatabase?: "postgresql" | "mysql" | "mongodb" | "sqlite";
    preferredFramework?: "express" | "fastify" | "nestjs" | "koa";
  };
}

export interface ArchitectureResponse {
  systemArchitecture: string;
  apiRoutes: ApiRoute[];
  databaseSchema: DatabaseSchema;
  mermaidDiagrams: MermaidDiagram[];
  fileStructure: FileStructure;
  backendCode: BackendCodeTemplate[];
  projectName?: string;
  securityConsiderations?: string[];
  deploymentNotes?: string;
}

export interface ApiRoute {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  description: string;
  authentication?: boolean;
  rateLimit?: {
    maxRequests: number;
    windowMs: number;
  };
  requestBody?: {
    type: string;
    properties: Record<
      string,
      {
        type: string;
        required: boolean;
        description?: string;
        example?: any;
      }
    >;
  };
  responseBody?: {
    successCode: number;
    errorCodes: number[];
    schema: {
      type: string;
      properties: Record<
        string,
        {
          type: string;
          description?: string;
          example?: any;
        }
      >;
    };
  };
  queryParams?: Record<
    string,
    {
      type: string;
      required: boolean;
      description?: string;
      example?: any;
    }
  >;
  pathParams?: Record<
    string,
    {
      type: string;
      description?: string;
      example?: any;
    }
  >;
}

export interface DatabaseSchema {
  tables: Table[];
  relationships: Relationship[];
  enums?: DatabaseEnum[];
  views?: DatabaseView[];
}

export interface Table {
  name: string;
  description?: string;
  columns: Column[];
  indexes?: Index[];
  constraints?: Constraint[];
}

export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey?: boolean;
  defaultValue?: string;
  foreignKey?: ForeignKey;
  unique?: boolean;
  autoIncrement?: boolean;
  comment?: string;
}

export interface ForeignKey {
  table: string;
  column: string;
  onDelete?: "CASCADE" | "SET NULL" | "RESTRICT" | "NO ACTION";
  onUpdate?: "CASCADE" | "SET NULL" | "RESTRICT" | "NO ACTION";
}

export interface Index {
  name: string;
  columns: string[];
  unique?: boolean;
  type?: "BTREE" | "HASH" | "GIN" | "GIST";
}

export interface Constraint {
  name: string;
  type: "CHECK" | "UNIQUE" | "FOREIGN KEY" | "PRIMARY KEY";
  definition: string;
  columns?: string[];
}

export interface Relationship {
  name?: string;
  from_table: string;
  from_column: string;
  to_table: string;
  to_column: string;
  type: "one-to-one" | "one-to-many" | "many-to-many";
  on_delete?: "CASCADE" | "SET NULL" | "RESTRICT" | "NO ACTION";
  on_update?: "CASCADE" | "SET NULL" | "RESTRICT" | "NO ACTION";
}

export interface DatabaseEnum {
  name: string;
  values: string[];
}

export interface DatabaseView {
  name: string;
  definition: string;
  columns: string[];
}

export interface MermaidDiagram {
  type: "flowchart" | "er" | "sequence" | "class" | "state" | "gantt";
  content: string;
  title: string;
  description?: string;
}

export interface FileStructure {
  root: string;
  directories: Directory[];
  files: FileItem[];
  description?: string;
}

export interface Directory {
  name: string;
  path: string;
  description?: string;
  children?: (Directory | FileItem)[];
}

export interface FileItem {
  name: string;
  path: string;
  type: string;
  description?: string;
  size?: number;
}

export interface BackendCodeTemplate {
  filePath: string;
  language: string;
  content: string;
  description: string;
  dependencies?: string[];
  imports?: string[];
  exports?: string[];
}

// Additional utility interfaces
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ArchitectureApiError {
  statusCode: number;
  message: string;
  errors?: ValidationError[];
  timestamp: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
