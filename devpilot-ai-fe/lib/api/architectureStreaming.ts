import { API_ENDPOINTS } from "./config";
import { ArchitectureRequest, ArchitectureResponse } from "./architecture";

export type StreamEventType =
  | "systemArchitecture"
  | "apiRoutes"
  | "databaseSchema"
  | "mermaidDiagrams"
  | "fileStructure"
  | "backendCode"
  | "progress"
  | "error"
  | "complete"
  | "connected"
  | "closed"
  | "stepStart"
  | "stepComplete"
  | "stepError"
  | "quality"
  | "metadata";

export interface StreamEvent {
  type: StreamEventType;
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
}

export interface StreamingCallbacks {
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
  onQuality?: (qualityReport: any) => void;
  onError?: (message: string) => void;
  onComplete?: (fullResponse: ArchitectureResponse) => void;
}

/**
 * Stream architecture generation using Server-Sent Events with AI SDK utilities
 */
export async function streamArchitecture(
  request: ArchitectureRequest,
  callbacks: StreamingCallbacks
): Promise<void> {
  const fullResponse: Partial<ArchitectureResponse> = {
    systemArchitecture: "",
    apiRoutes: [],
    databaseSchema: { tables: [], relationships: [] },
    mermaidDiagrams: [],
    fileStructure: { root: "project", directories: [], files: [] },
    backendCode: [],
    projectName: "",
  };

  try {
    const response = await fetch(API_ENDPOINTS.ARCHITECTURE.STREAM, {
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
      throw new Error(error.error?.message || "Failed to start streaming");
    }

    if (!response.body) {
      throw new Error("Response body is null");
    }

    // Parse SSE stream with improved error handling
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
            const event: StreamEvent = JSON.parse(line.slice(6));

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

              case "error":
                callbacks.onError?.(event.message || "Unknown error");
                throw new Error(event.message || "Unknown error");

              case "metadata":
                if (event.data?.projectName) {
                  fullResponse.projectName = event.data.projectName;
                }
                break;

              case "complete":
                callbacks.onComplete?.(fullResponse as ArchitectureResponse);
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
    callbacks.onError?.(error.message || "Streaming failed");
    throw error;
  }
}
