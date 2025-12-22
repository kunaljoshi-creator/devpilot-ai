import { ArchitectureComponent, ArchitectureResponse } from "@/lib/api/architecture";

export interface GenerationStep {
  component: ArchitectureComponent;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  stepNumber: number;
  message?: string;
}

export interface DashboardState {
  prompt: string;
  outputMode: "prompt" | "output";
  expandedSections: Set<string>;
  loading: boolean;
  error: string | null;
  architectureData: ArchitectureResponse | null;
  useStreaming: boolean;
  streamingProgress: number;
  streamingMessage: string;
  selectedComponents: Set<ArchitectureComponent>;
  generationSteps: GenerationStep[];
  currentStep: number;
  totalSteps: number;
}
