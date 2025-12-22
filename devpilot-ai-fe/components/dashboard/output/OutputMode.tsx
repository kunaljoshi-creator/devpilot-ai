"use client";

import {
  Loader2,
  AlertCircle,
  Copy,
  Download,
  FileCode,
  Code,
  Network,
  Route,
  Database,
  FolderKanban,
  FileSearch,
  Zap,
  ShieldCheck,
  TrendingUp,
  Cloud,
  ListChecks,
} from "lucide-react";
import {
  ArchitectureResponse,
  ArchitectureComponent,
} from "@/lib/api/architecture";
import { GenerationStep } from "../shared/types";
import { ProgressTracker } from "./ProgressTracker";
import { ArchitectureContent } from "../content/ArchitectureContent";
import { ApiContent } from "../content/ApiContent";
import { DatabaseContent } from "../content/DatabaseContent";
import { DiagramsContent } from "../content/DiagramsContent";
import { FileStructureContent } from "../content/FileStructureContent";
import { CodeContent } from "../content/CodeContent";

interface OutputModeProps {
  architectureData: ArchitectureResponse | null;
  loading: boolean;
  error: string | null;
  onExport: (format: "markdown" | "json") => void;
  onCopyAll: () => void;
  streamingProgress: number;
  streamingMessage: string;
  generationSteps: GenerationStep[];
  currentStep: number;
  totalSteps: number;
}

/**
 * Output mode component displaying generated architecture in a continuous blog-like layout
 */
export function OutputMode({
  architectureData,
  loading,
  error,
  onExport,
  onCopyAll,
  streamingProgress,
  streamingMessage,
  generationSteps,
  currentStep,
  totalSteps,
}: OutputModeProps) {
  if (loading && streamingProgress === 0) {
    return (
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
          <p className="text-white/60">Starting generation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="glass-strong rounded-xl p-8 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-red-400 mb-2">Error</h3>
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!architectureData) {
    return null;
  }

  // Dynamic sections based on what's available in architectureData
  const sectionMap: Record<
    string,
    { icon: React.ReactNode; title: string; content: React.ReactNode }
  > = {
    productOverview: {
      icon: <FileSearch className="w-5 h-5 text-[#00E8FF]" />,
      title: "Product Overview",
      content: (
        <ArchitectureContent data={architectureData.productOverview || ""} />
      ),
    },
    systemArchitecture: {
      icon: <Network className="w-5 h-5 text-[#9D6CFF]" />,
      title: "System Architecture",
      content: (
        <ArchitectureContent data={architectureData.systemArchitecture || ""} />
      ),
    },
    realTimeCommunication: {
      icon: <Zap className="w-5 h-5 text-[#00E8FF]" />,
      title: "Real-time Communication",
      content: (
        <ArchitectureContent
          data={architectureData.realTimeCommunication || ""}
        />
      ),
    },
    apiRoutes: {
      icon: <Route className="w-5 h-5 text-[#9D6CFF]" />,
      title: "API Routes",
      content: <ApiContent data={architectureData.apiRoutes || []} />,
    },
    databaseSchema: {
      icon: <Database className="w-5 h-5 text-[#00E8FF]" />,
      title: "Database Schema",
      content: (
        <DatabaseContent
          data={
            architectureData.databaseSchema || { tables: [], relationships: [] }
          }
        />
      ),
    },
    securityArchitecture: {
      icon: <ShieldCheck className="w-5 h-5 text-[#9D6CFF]" />,
      title: "Security Architecture",
      content: (
        <ArchitectureContent
          data={architectureData.securityArchitecture || ""}
        />
      ),
    },
    mermaidDiagrams: {
      icon: <FileCode className="w-5 h-5 text-[#00E8FF]" />,
      title: "Mermaid Diagrams",
      content: (
        <DiagramsContent data={architectureData.mermaidDiagrams || []} />
      ),
    },
    scalabilityPerformance: {
      icon: <TrendingUp className="w-5 h-5 text-[#9D6CFF]" />,
      title: "Scalability & Performance",
      content: (
        <ArchitectureContent
          data={architectureData.scalabilityPerformance || ""}
        />
      ),
    },
    deploymentStrategy: {
      icon: <Cloud className="w-5 h-5 text-[#00E8FF]" />,
      title: "Deployment Strategy",
      content: (
        <ArchitectureContent data={architectureData.deploymentStrategy || ""} />
      ),
    },
    fileStructure: {
      icon: <FolderKanban className="w-5 h-5 text-[#9D6CFF]" />,
      title: "File Structure",
      content: (
        <FileStructureContent
          data={
            architectureData.fileStructure || {
              root: "",
              directories: [],
              files: [],
            }
          }
        />
      ),
    },
    backendCode: {
      icon: <Code className="w-5 h-5 text-[#00E8FF]" />,
      title: "Generated Backend Code",
      content: <CodeContent data={architectureData.backendCode || []} />,
    },
    implementationPlan: {
      icon: <ListChecks className="w-5 h-5 text-[#9D6CFF]" />,
      title: "Implementation Plan",
      content: (
        <ArchitectureContent data={architectureData.implementationPlan || ""} />
      ),
    },
  };

  // Compile sections in order of appearance in architectureData or a sensible technical order
  const order: ArchitectureComponent[] = [
    "productOverview",
    "systemArchitecture",
    "realTimeCommunication",
    "apiRoutes",
    "databaseSchema",
    "securityArchitecture",
    "mermaidDiagrams",
    "scalabilityPerformance",
    "deploymentStrategy",
    "fileStructure",
    "backendCode",
    "implementationPlan",
  ];

  const activeSections = order
    .filter((id) => {
      const data = (architectureData as any)[id];
      if (Array.isArray(data)) return data.length > 0;
      if (typeof data === "object" && data !== null)
        return Object.keys(data).length > 0;
      return !!data;
    })
    .map((id, index) => ({
      id,
      ...sectionMap[id],
      title: `${index + 1}. ${sectionMap[id].title}`,
    }));

  return (
    <div className="max-w-6xl mx-auto">
      <ProgressTracker
        loading={loading}
        streamingProgress={streamingProgress}
        streamingMessage={streamingMessage}
        generationSteps={generationSteps}
        currentStep={currentStep}
        totalSteps={totalSteps}
      />

      <div className="mb-12 flex items-center justify-between border-b border-white/10 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]">
            Architecture Specification
          </h2>
          <p className="text-white/60 text-lg">
            {loading
              ? "Generating in real-time..."
              : "Comprehensive system design and technical documentation"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onCopyAll}
            className="px-6 py-2.5 glass rounded-xl text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm font-medium border border-white/10"
            title="Copy all to clipboard"
          >
            <Copy className="w-4 h-4" />
            Copy All
          </button>
          <div className="relative group">
            <button className="px-6 py-2.5 glass rounded-xl text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm font-medium border border-white/10">
              <Download className="w-4 h-4" />
              Export
            </button>
            <div className="absolute right-0 top-full mt-2 glass-strong rounded-xl border border-white/10 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 w-48 shadow-2xl">
              <button
                onClick={() => onExport("markdown")}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-white/5 text-white text-sm flex items-center gap-3 transition-colors"
              >
                <FileCode className="w-4 h-4 text-[#00E8FF]" />
                Markdown (.md)
              </button>
              <button
                onClick={() => onExport("json")}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-white/5 text-white text-sm flex items-center gap-3 transition-colors"
              >
                <Code className="w-4 h-4 text-[#9D6CFF]" />
                JSON (.json)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-16 pb-24">
        {activeSections.map((section) => (
          <div key={section.id} className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                {section.icon}
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                {section.title}
              </h3>
            </div>
            <div className="pl-0 md:pl-12">
              <div className="glass-light rounded-3xl p-1 border border-white/5 overflow-hidden shadow-sm">
                <div className="p-1">{section.content}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
