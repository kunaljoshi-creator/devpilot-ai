import { API_ENDPOINTS, API_BASE_URL, handleApiResponse } from "./config";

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
  selectedComponents?: ArchitectureComponent[];
}

export interface ArchitectureResponse {
  systemArchitecture: string;
  apiRoutes: ApiRoute[];
  databaseSchema: DatabaseSchema;
  mermaidDiagrams: MermaidDiagram[];
  fileStructure: FileStructure;
  backendCode: BackendCodeTemplate[];
  projectName?: string;
  productOverview?: string;
  realTimeCommunication?: string;
  securityArchitecture?: string;
  scalabilityPerformance?: string;
  deploymentStrategy?: string;
  implementationPlan?: string;
}

export interface ApiRoute {
  method: string;
  path: string;
  description: string;
  requestBody?: any;
  responseBody?: any;
}

export interface DatabaseSchema {
  tables: Table[];
  relationships: Relationship[];
}

export interface Table {
  name: string;
  columns: Column[];
  indexes?: Index[];
}

export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey?: boolean;
  foreignKey?: ForeignKey;
}

export interface ForeignKey {
  table: string;
  column: string;
}

export interface Index {
  name: string;
  columns: string[];
  unique?: boolean;
}

export interface Relationship {
  from: string;
  to: string;
  type: "one-to-one" | "one-to-many" | "many-to-many";
}

export interface MermaidDiagram {
  type: "flowchart" | "er" | "sequence" | "class";
  content: string;
  title: string;
}

export interface FileStructure {
  root: string;
  directories: Directory[];
  files: FileItem[];
}

export interface Directory {
  name: string;
  path: string;
  children?: (Directory | FileItem)[];
}

export interface FileItem {
  name: string;
  path: string;
  type: string;
}

export interface BackendCodeTemplate {
  filePath: string;
  language: string;
  content: string;
  description: string;
}

/**
 * Generate architecture from prompt
 */
export async function generateArchitecture(
  request: ArchitectureRequest
): Promise<ArchitectureResponse> {
  const response = await fetch(API_ENDPOINTS.ARCHITECTURE.GENERATE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<ArchitectureResponse>(response);
}

/**
 * Generate a single architecture component
 */
export async function generateComponent(
  component: ArchitectureComponent,
  prompt: string,
  existingData?: Partial<ArchitectureResponse>
): Promise<any> {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";
  const response = await fetch(
    `${API_BASE_URL}/api/architecture/generate-component`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        component,
        prompt,
        existingData,
      }),
    }
  );

  const result = await handleApiResponse<{
    success: boolean;
    component: string;
    data: any;
  }>(response);
  return result.data;
}
