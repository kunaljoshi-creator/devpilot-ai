"use client";

import { Loader2, AlertCircle, Copy, Download, FileCode, Code, Network, Route, Database, FolderKanban } from "lucide-react";
import { ArchitectureResponse, ArchitectureComponent } from "@/lib/api/architecture";
import { GenerationStep } from "../types";
import { ProgressTracker } from "./ProgressTracker";
import { CollapsibleSection } from "./CollapsibleSection";
import { ComponentSelector } from "./ComponentSelector";
import { ArchitectureContent } from "../content/ArchitectureContent";
import { ApiContent } from "../content/ApiContent";
import { DatabaseContent } from "../content/DatabaseContent";
import { DiagramsContent } from "../content/DiagramsContent";
import { FileStructureContent } from "../content/FileStructureContent";
import { CodeContent } from "../content/CodeContent";

interface OutputModeProps {
  expandedSections: Set<string>;
  toggleSection: (s: string) => void;
  architectureData: ArchitectureResponse | null;
  loading: boolean;
  error: string | null;
  onExport: (format: "markdown" | "json") => void;
  onCopyAll: () => void;
  streamingProgress: number;
  streamingMessage: string;
  useStreaming: boolean;
  generationSteps: GenerationStep[];
  currentStep: number;
  totalSteps: number;
  availableComponents: Set<ArchitectureComponent>;
  generatingComponent: ArchitectureComponent | null;
  onGenerateNextComponent: (component: ArchitectureComponent) => void;
}

/**
 * Output mode component displaying generated architecture with collapsible sections
 */
export function OutputMode({
  expandedSections,
  toggleSection,
  architectureData,
  loading,
  error,
  onExport,
  onCopyAll,
  streamingProgress,
  streamingMessage,
  useStreaming,
  generationSteps,
  currentStep,
  totalSteps,
  availableComponents,
  generatingComponent,
  onGenerateNextComponent,
}: OutputModeProps) {
  if (loading && useStreaming && streamingProgress === 0) {
    return (
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
          <p className="text-white/60">Starting streaming generation...</p>
        </div>
      </div>
    );
  }

  if (loading && !useStreaming) {
    return (
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
          <p className="text-white/60">Generating your architecture...</p>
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

  const sections = [
    {
      id: "architecture",
      icon: <Network />,
      title: "System Architecture",
      content: <ArchitectureContent data={architectureData.systemArchitecture} />,
    },
    {
      id: "api",
      icon: <Route />,
      title: "API Routes",
      content: <ApiContent data={architectureData.apiRoutes} />,
    },
    {
      id: "database",
      icon: <Database />,
      title: "Database Schema",
      content: <DatabaseContent data={architectureData.databaseSchema} />,
    },
    {
      id: "diagrams",
      icon: <FileCode />,
      title: "Mermaid Diagrams",
      content: <DiagramsContent data={architectureData.mermaidDiagrams} />,
    },
    {
      id: "structure",
      icon: <FolderKanban />,
      title: "File Structure",
      content: <FileStructureContent data={architectureData.fileStructure} />,
    },
    {
      id: "code",
      icon: <Code />,
      title: "Generated Backend Code",
      content: <CodeContent data={architectureData.backendCode} />,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <ProgressTracker
        loading={loading}
        useStreaming={useStreaming}
        streamingProgress={streamingProgress}
        streamingMessage={streamingMessage}
        generationSteps={generationSteps}
        currentStep={currentStep}
        totalSteps={totalSteps}
      />

      {/* Component Selector - Show available components to generate next */}
      {architectureData && availableComponents.size > 0 && (
        <ComponentSelector
          availableComponents={availableComponents}
          generatingComponent={generatingComponent}
          onSelect={onGenerateNextComponent}
        />
      )}

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Generated Architecture
          </h2>
          <p className="text-white/60">
            {loading && useStreaming
              ? "Streaming in real-time..."
              : "Review and customize your system architecture"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCopyAll}
            className="px-4 py-2 glass rounded-lg text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm"
            title="Copy all to clipboard"
          >
            <Copy className="w-4 h-4" />
            Copy All
          </button>
          <div className="relative group">
            <button className="px-4 py-2 glass rounded-lg text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" />
              Export
            </button>
            <div className="absolute right-0 top-full mt-2 glass-strong rounded-lg border border-white/10 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => onExport("markdown")}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/5 text-white text-sm flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                Markdown
              </button>
              <button
                onClick={() => onExport("json")}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/5 text-white text-sm flex items-center gap-2"
              >
                <Code className="w-4 h-4" />
                JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <CollapsibleSection
            key={section.id}
            icon={section.icon}
            title={section.title}
            isExpanded={expandedSections.has(section.id)}
            onToggle={() => toggleSection(section.id)}
          >
            {section.content}
          </CollapsibleSection>
        ))}
      </div>
    </div>
  );
}
