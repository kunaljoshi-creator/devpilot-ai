"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  generateArchitecture,
  generateComponent,
  ArchitectureResponse,
  ArchitectureComponent,
} from "@/lib/api/architecture";
import {
  streamArchitecture,
  StreamingCallbacks,
} from "@/lib/api/architectureStreaming";
import { showToast } from "@/components/ui/Toast";
import { Sidebar } from "@/components/dashboard/layout/Sidebar";
import { useSidebar } from "@/lib/contexts/SidebarContext";
import { PromptMode } from "@/components/dashboard/prompt/PromptMode";
import { OutputMode } from "@/components/dashboard/output/OutputMode";
import { GenerationStep } from "@/components/dashboard/shared/types";
import {
  ALL_COMPONENTS,
  COMPONENT_LABELS,
} from "@/components/dashboard/shared/constants";
import {
  exportArchitecture,
  generateMarkdownExport,
} from "@/components/dashboard/utils/exportUtils";

export default function Dashboard() {
  const router = useRouter();
  const { sidebarWidth } = useSidebar();
  const [darkMode, setDarkMode] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [outputMode, setOutputMode] = useState<"prompt" | "output">("prompt");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [architectureData, setArchitectureData] =
    useState<ArchitectureResponse | null>(null);
  const [streamingProgress, setStreamingProgress] = useState(0);
  const [streamingMessage, setStreamingMessage] = useState("");
  // Note: selectedComponents is kept for compatibility but not used in step-by-step flow
  const [selectedComponents, setSelectedComponents] = useState<
    Set<ArchitectureComponent>
  >(new Set(ALL_COMPONENTS));
  const [generationSteps, setGenerationSteps] = useState<GenerationStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);

  // Check for prompt from URL params
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlPrompt = params.get("prompt");
      if (urlPrompt) {
        setPrompt(decodeURIComponent(urlPrompt));
      }
    }
  }, []);

  const handleReset = () => {
    setPrompt("");
    setArchitectureData(null);
    setOutputMode("prompt");
    setError(null);
    setStreamingProgress(0);
    setStreamingMessage("");
    setGenerationSteps([]);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast("Please enter a prompt", "warning");
      setError("Please enter a prompt");
      return;
    }

    setLoading(true);
    setError(null);
    setOutputMode("output");
    setStreamingProgress(0);
    setStreamingMessage("Starting generation...");
    setCurrentStep(0);
    setTotalSteps(0);
    setGenerationSteps([]);

    // Initialize empty architecture data
    const initialData: ArchitectureResponse = {
      systemArchitecture: "",
      apiRoutes: [],
      databaseSchema: { tables: [], relationships: [] },
      mermaidDiagrams: [],
      fileStructure: { root: "project", directories: [], files: [] },
      backendCode: [],
    };
    setArchitectureData(initialData);

    try {
      await streamArchitecture(
        { prompt, selectedComponents: Array.from(selectedComponents) },
        {
          onSystemArchitecture: (data) => {
            setArchitectureData((prev) =>
              prev ? { ...prev, systemArchitecture: data } : prev
            );
          },
          onApiRoutes: (data) => {
            setArchitectureData((prev) =>
              prev ? { ...prev, apiRoutes: data } : prev
            );
          },
          onDatabaseSchema: (data) => {
            setArchitectureData((prev) =>
              prev ? { ...prev, databaseSchema: data } : prev
            );
          },
          onMermaidDiagrams: (data) => {
            setArchitectureData((prev) =>
              prev ? { ...prev, mermaidDiagrams: data } : prev
            );
          },
          onProgress: (progress, message, step, total) => {
            setStreamingProgress(progress);
            if (message) setStreamingMessage(message);
            if (step) setCurrentStep(step);
            if (total) setTotalSteps(total);
          },
          onStepComplete: (component, step, total) => {
            setGenerationSteps((prev) => {
              const existing = prev.find((s) => s.component === component);
              if (existing) {
                return prev.map((s) =>
                  s.component === component ? { ...s, status: "completed" } : s
                );
              }
              return [
                ...prev,
                {
                  component: component as ArchitectureComponent,
                  status: "completed",
                  stepNumber: step,
                  message: `${component} complete`,
                },
              ];
            });
          },
          onComplete: (fullResponse) => {
            setArchitectureData(fullResponse);
            setLoading(false);
            setStreamingProgress(100);
            setStreamingMessage("Architecture generation complete!");
            showToast("Architecture generated successfully!", "success");
          },
          onError: (err) => {
            setError(err);
            showToast(err, "error");
            setLoading(false);
          },
        }
      );
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to generate architecture";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      // setLoading(false) is handled in onComplete/onError/catch
    }
  };

  const handleExport = (format: "markdown" | "json") => {
    if (!architectureData) {
      showToast("No architecture data to export", "warning");
      return;
    }

    try {
      exportArchitecture(architectureData, format);
      showToast(`Exported as ${format.toUpperCase()}`, "success");
    } catch (err: any) {
      showToast("Failed to export", "error");
    }
  };

  const handleCopyAll = () => {
    if (!architectureData) {
      showToast("No architecture data to copy", "warning");
      return;
    }

    const markdown = generateMarkdownExport(architectureData);
    navigator.clipboard.writeText(markdown);
    showToast("Architecture copied to clipboard", "success");
  };

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      <Sidebar />

      <div 
        className="flex-1 flex flex-col transition-all duration-300 ease-in-out"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        <main className="flex-1 p-8 overflow-y-auto">
          {outputMode === "prompt" ? (
            <PromptMode
              prompt={prompt}
              setPrompt={setPrompt}
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
              selectedComponents={selectedComponents}
              setSelectedComponents={setSelectedComponents}
            />
          ) : (
            <OutputMode
              architectureData={architectureData}
              loading={loading}
              error={error}
              onExport={handleExport}
              onCopyAll={handleCopyAll}
              streamingProgress={streamingProgress}
              streamingMessage={streamingMessage}
              generationSteps={generationSteps}
              currentStep={currentStep}
              totalSteps={totalSteps}
            />
          )}
        </main>
      </div>
    </div>
  );
}
