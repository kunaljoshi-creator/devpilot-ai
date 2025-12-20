import { API_ENDPOINTS } from "./config";
import { ArchitectureRequest, ArchitectureResponse } from "./architecture";

export type EnhancedStreamEventType =
  | "systemArchitecture"
  | "apiRoutes"
  | "databaseSchema"
  | "mermaidDiagrams"
  | "fileStructure"
  | "backendCode"
  | "progress"
  | "quality"
  | "error"
  | "complete"
  | "connected"
  | "closed"
  | "stepStart"
  | "stepComplete"
  | "stepError";

export interface QualityReport {
  score: number; // 0-10
  wordCount: number;
  issues: string[];
  suggestions: string[];
  passesMinimum: boolean;
}

export interface EnhancedStreamEvent {
  type: EnhancedStreamEventType;
  data?: any;
  progress?: number;
  message?: string;
  component?: string;
  stepNumber?: number;
  totalSteps?: number;
  currentStep?: number;
  currentComponent?: string;
  completedSteps?: number;
  qualityScore?: number;
  memoryStats?: {
    generationId: string;
    componentsGenerated: number;
    components: string[];
  };
}

export interface EnhancedStreamingCallbacks {
  onSystemArchitecture?: (data: string) => void;
  onApiRoutes?: (data: any[]) => void;
  onDatabaseSchema?: (data: any) => void;
  onMermaidDiagrams?: (data: any[]) => void;
  onFileStructure?: (data: any) => void;
  onBackendCode?: (data: any[]) => void;
  onProgress?: (
    progress: number,
    message?: string,
    currentStep?: number,
    totalSteps?: number
  ) => void;
  onStepStart?: (
    component: string,
    stepNumber: number,
    totalSteps: number
  ) => void;
  onStepComplete?: (
    component: string,
    stepNumber: number,
    totalSteps: number
  ) => void;
  onStepError?: (component: string, message: string) => void;
  onQuality?: (report: QualityReport) => void;
  onError?: (message: string) => void;
  onComplete?: (
    fullResponse: ArchitectureResponse,
    qualityScore?: number
  ) => void;
}

/**
 * Stream ENHANCED architecture generation with memory, context, and quality validation
 */
export async function streamEnhancedArchitecture(
  request: ArchitectureRequest,
  callbacks: EnhancedStreamingCallbacks
): Promise<void> {
  const fullResponse: Partial<ArchitectureResponse> = {
    systemArchitecture: "",
    apiRoutes: [],
    databaseSchema: { tables: [], relationships: [] },
    mermaidDiagrams: [],
    fileStructure: { root: "project", directories: [], files: [] },
    backendCode: [],
  };

  let qualityScore: number | undefined;

  try {
    const API_BASE_URL =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";
    const response = await fetch(`${API_BASE_URL}/api/architecture/enhanced`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: {
          message: `HTTP ${response.status}: ${response.statusText}`,
        },
      }));
      throw new Error(
        error.error?.message || "Failed to start enhanced streaming"
      );
    }

    if (!response.body) {
      throw new Error("Response body is null");
    }

    // Parse SSE stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const event: EnhancedStreamEvent = JSON.parse(line.slice(6));

            switch (event.type) {
              case "connected":
                // Connection established
                break;

              case "systemArchitecture":
                fullResponse.systemArchitecture = event.data || "";
                callbacks.onSystemArchitecture?.(event.data || "");
                break;

              case "apiRoutes":
                fullResponse.apiRoutes = Array.isArray(event.data)
                  ? event.data
                  : [];
                callbacks.onApiRoutes?.(fullResponse.apiRoutes);
                break;

              case "databaseSchema":
                fullResponse.databaseSchema = event.data || {
                  tables: [],
                  relationships: [],
                };
                callbacks.onDatabaseSchema?.(fullResponse.databaseSchema);
                break;

              case "mermaidDiagrams":
                fullResponse.mermaidDiagrams = Array.isArray(event.data)
                  ? event.data
                  : [];
                callbacks.onMermaidDiagrams?.(fullResponse.mermaidDiagrams);
                break;

              case "fileStructure":
                fullResponse.fileStructure = event.data || {
                  root: "project",
                  directories: [],
                  files: [],
                };
                callbacks.onFileStructure?.(fullResponse.fileStructure);
                break;

              case "backendCode":
                fullResponse.backendCode = Array.isArray(event.data)
                  ? event.data
                  : [];
                callbacks.onBackendCode?.(fullResponse.backendCode);
                break;

              case "progress":
                callbacks.onProgress?.(
                  event.progress || 0,
                  event.message,
                  event.currentStep,
                  event.totalSteps
                );
                break;

              case "stepStart":
                callbacks.onStepStart?.(
                  event.component || "",
                  event.stepNumber || 0,
                  event.totalSteps || 0
                );
                break;

              case "stepComplete":
                callbacks.onStepComplete?.(
                  event.component || "",
                  event.stepNumber || 0,
                  event.totalSteps || 0
                );
                break;

              case "stepError":
                callbacks.onStepError?.(
                  event.component || "",
                  event.message || "Unknown error"
                );
                break;

              case "quality":
                // NEW: Quality validation report
                if (event.data) {
                  qualityScore = event.data.score;
                  callbacks.onQuality?.(event.data as QualityReport);
                }
                break;

              case "error":
                callbacks.onError?.(event.message || "Unknown error");
                throw new Error(event.message || "Unknown error");

              case "complete":
                qualityScore = event.qualityScore;
                callbacks.onComplete?.(
                  fullResponse as ArchitectureResponse,
                  qualityScore
                );
                break;

              case "closed":
                // Stream closed
                break;
            }
          } catch (parseError) {
            console.error("Failed to parse SSE event:", parseError, line);
          }
        }
      }
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Enhanced streaming failed";
    callbacks.onError?.(errorMessage);
    throw error instanceof Error ? error : new Error(errorMessage);
  }
}
