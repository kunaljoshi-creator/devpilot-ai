"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  generateArchitecture,
  ArchitectureResponse,
  ArchitectureComponent,
} from "@/lib/api/architecture";
import {
  streamArchitecture,
  StreamingCallbacks,
} from "@/lib/api/architectureStreaming";
import { showToast } from "@/components/ui/Toast";
import { Sidebar } from "@/components/dashboard/layout/Sidebar";
import { Header } from "@/components/dashboard/layout/Header";
import { PromptMode } from "@/components/dashboard/prompt/PromptMode";
import { OutputMode } from "@/components/dashboard/output/OutputMode";
import { GenerationStep } from "@/components/dashboard/types";
import { ALL_COMPONENTS } from "@/components/dashboard/constants";
import { exportArchitecture, generateMarkdownExport } from "@/components/dashboard/utils/exportUtils";

export default function Dashboard() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [outputMode, setOutputMode] = useState<"prompt" | "output">("prompt");
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set([
      "architecture",
      "api",
      "database",
      "diagrams",
      "structure",
      "code",
    ])
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [architectureData, setArchitectureData] =
    useState<ArchitectureResponse | null>(null);
  const [useStreaming, setUseStreaming] = useState(true);
  const [streamingProgress, setStreamingProgress] = useState(0);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [selectedComponents, setSelectedComponents] = useState<Set<ArchitectureComponent>>(
    new Set(ALL_COMPONENTS)
  );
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

  const toggleSection = (section: string) => {
    const newSet = new Set(expandedSections);
    if (newSet.has(section)) {
      newSet.delete(section);
    } else {
      newSet.add(section);
    }
    setExpandedSections(newSet);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast("Please enter a prompt", "warning");
      setError("Please enter a prompt");
      return;
    }

    if (selectedComponents.size === 0) {
      showToast("Please select at least one component to generate", "warning");
      setError("Please select at least one component");
      return;
    }

    setLoading(true);
    setError(null);
    setOutputMode("output");
    setStreamingProgress(0);
    setStreamingMessage("");
    setCurrentStep(0);
    setTotalSteps(selectedComponents.size);

    // Initialize generation steps
    const componentsArray = Array.from(selectedComponents);
    const steps: GenerationStep[] = componentsArray.map((component, index) => ({
      component,
      status: 'pending',
      stepNumber: index + 1,
    }));
    setGenerationSteps(steps);

    // Initialize empty architecture data for streaming
    const initialData: ArchitectureResponse = {
      systemArchitecture: "",
      apiRoutes: [],
      databaseSchema: { tables: [], relationships: [] },
      mermaidDiagrams: [],
      fileStructure: { root: "project", directories: [], files: [] },
      backendCode: [],
    };
    setArchitectureData(initialData);

    if (useStreaming) {
      showToast("Starting streaming generation...", "info");

      const callbacks: StreamingCallbacks = {
        onSystemArchitecture: (data: string) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, systemArchitecture: data } : initialData
          );
        },
        onApiRoutes: (data: any[]) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, apiRoutes: data } : initialData
          );
        },
        onDatabaseSchema: (data: any) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, databaseSchema: data } : initialData
          );
        },
        onMermaidDiagrams: (data: any[]) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, mermaidDiagrams: data } : initialData
          );
        },
        onFileStructure: (data: any) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, fileStructure: data } : initialData
          );
        },
        onBackendCode: (data: any[]) => {
          setArchitectureData((prev) =>
            prev ? { ...prev, backendCode: data } : initialData
          );
        },
        onProgress: (progress: number, message?: string, currentStep?: number, totalSteps?: number) => {
          setStreamingProgress(progress);
          setStreamingMessage(message || "");
          if (currentStep !== undefined) setCurrentStep(currentStep);
          if (totalSteps !== undefined) setTotalSteps(totalSteps);
        },
        onStepStart: (component: string, stepNumber: number, totalSteps: number) => {
          setGenerationSteps((prev) =>
            prev.map((step) =>
              step.component === component
                ? { ...step, status: 'in_progress' as const, message: `Generating ${component}...` }
                : step
            )
          );
          setCurrentStep(stepNumber);
          setTotalSteps(totalSteps);
        },
        onStepComplete: (component: string, stepNumber: number, totalSteps: number) => {
          setGenerationSteps((prev) =>
            prev.map((step) =>
              step.component === component
                ? { ...step, status: 'completed' as const, message: `${component} complete` }
                : step
            )
          );
        },
        onStepError: (component: string, message: string) => {
          setGenerationSteps((prev) =>
            prev.map((step) =>
              step.component === component
                ? { ...step, status: 'error' as const, message }
                : step
            )
          );
        },
        onError: (message: string) => {
          setError(message);
          showToast(message, "error");
          setLoading(false);
        },
        onComplete: (fullResponse: ArchitectureResponse) => {
          setArchitectureData(fullResponse);
          setStreamingProgress(100);
          setStreamingMessage("Complete!");
          showToast("Architecture generated successfully!", "success");
          setLoading(false);
        },
      };

      try {
        await streamArchitecture({ 
          prompt, 
          selectedComponents: Array.from(selectedComponents) 
        }, callbacks);
      } catch (err: any) {
        const errorMessage = err.message || "Failed to stream architecture";
        setError(errorMessage);
        showToast(errorMessage, "error");
        setOutputMode("prompt");
        setLoading(false);
      }
    } else {
      showToast("Generating architecture...", "info");

      try {
        const result = await generateArchitecture({ 
          prompt,
          selectedComponents: Array.from(selectedComponents)
        });
        setArchitectureData(result);
        showToast("Architecture generated successfully!", "success");
      } catch (err: any) {
        const errorMessage = err.message || "Failed to generate architecture";
        setError(errorMessage);
        showToast(errorMessage, "error");
        setOutputMode("prompt");
      } finally {
        setLoading(false);
      }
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
    <div className="min-h-screen bg-[#0A0E27] flex">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Header darkMode={darkMode} setDarkMode={setDarkMode} />

        <main className="flex-1 p-8 overflow-y-auto">
          {outputMode === "prompt" ? (
            <PromptMode
              prompt={prompt}
              setPrompt={setPrompt}
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
              useStreaming={useStreaming}
              setUseStreaming={setUseStreaming}
              selectedComponents={selectedComponents}
              setSelectedComponents={setSelectedComponents}
            />
          ) : (
            <OutputMode
              expandedSections={expandedSections}
              toggleSection={toggleSection}
              architectureData={architectureData}
              loading={loading}
              error={error}
              onExport={handleExport}
              onCopyAll={handleCopyAll}
              streamingProgress={streamingProgress}
              streamingMessage={streamingMessage}
              useStreaming={useStreaming}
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
