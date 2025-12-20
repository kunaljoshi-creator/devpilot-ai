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
import { Header } from "@/components/dashboard/layout/Header";
import { PromptMode } from "@/components/dashboard/prompt/PromptMode";
import { OutputMode } from "@/components/dashboard/output/OutputMode";
import { GenerationStep } from "@/components/dashboard/types";
import {
  ALL_COMPONENTS,
  COMPONENT_LABELS,
} from "@/components/dashboard/constants";
import {
  exportArchitecture,
  generateMarkdownExport,
} from "@/components/dashboard/utils/exportUtils";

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
  // Note: selectedComponents is kept for compatibility but not used in step-by-step flow
  const [selectedComponents, setSelectedComponents] = useState<
    Set<ArchitectureComponent>
  >(new Set(ALL_COMPONENTS));
  const [generationSteps, setGenerationSteps] = useState<GenerationStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);
  const [availableComponents, setAvailableComponents] = useState<
    Set<ArchitectureComponent>
  >(new Set(ALL_COMPONENTS.filter((c) => c !== "systemArchitecture")));
  const [generatingComponent, setGeneratingComponent] =
    useState<ArchitectureComponent | null>(null);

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

    setLoading(true);
    setError(null);
    setOutputMode("output");
    setStreamingProgress(0);
    setStreamingMessage("");
    setCurrentStep(0);
    setTotalSteps(1);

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

    // Reset available components (all except systemArchitecture which we generate first)
    setAvailableComponents(
      new Set(ALL_COMPONENTS.filter((c) => c !== "systemArchitecture"))
    );

    // Step 1: Always generate System Architecture first
    try {
      setGeneratingComponent("systemArchitecture");
      setStreamingMessage("Generating System Architecture...");
      setStreamingProgress(10);

      const systemArch = await generateComponent("systemArchitecture", prompt);

      // Initialize architecture data with system architecture
      const initialData: ArchitectureResponse = {
        systemArchitecture: systemArch,
        apiRoutes: [],
        databaseSchema: { tables: [], relationships: [] },
        mermaidDiagrams: [],
        fileStructure: { root: "project", directories: [], files: [] },
        backendCode: [],
      };

      setArchitectureData(initialData);

      setStreamingProgress(100);
      setStreamingMessage(
        "System Architecture generated! Choose what to generate next."
      );
      showToast("System Architecture generated successfully!", "success");

      // Mark systemArchitecture as completed
      setGenerationSteps([
        {
          component: "systemArchitecture",
          status: "completed",
          stepNumber: 1,
          message: "System Architecture complete",
        },
      ]);
    } catch (err: any) {
      const errorMessage =
        err?.message || "Failed to generate system architecture";
      setError(errorMessage);
      showToast(errorMessage, "error");
      setOutputMode("prompt");
    } finally {
      setLoading(false);
      setGeneratingComponent(null);
    }
  };

  const handleGenerateNextComponent = async (
    component: ArchitectureComponent
  ) => {
    if (!architectureData || generatingComponent) return;

    setGeneratingComponent(component);
    setLoading(true);
    setError(null);

    try {
      setStreamingMessage(`Generating ${COMPONENT_LABELS[component]}...`);

      const result = await generateComponent(
        component,
        prompt,
        architectureData
      );

      // Update architecture data with new component
      setArchitectureData((prev) => {
        if (!prev) return prev;
        const updated = { ...prev };

        switch (component) {
          case "apiRoutes":
            updated.apiRoutes = Array.isArray(result) ? result : [];
            break;
          case "databaseSchema":
            updated.databaseSchema = result || {
              tables: [],
              relationships: [],
            };
            break;
          case "mermaidDiagrams":
            updated.mermaidDiagrams = Array.isArray(result) ? result : [];
            break;
          case "fileStructure":
            updated.fileStructure = result || {
              root: "project",
              directories: [],
              files: [],
            };
            break;
          case "backendCode":
            updated.backendCode = Array.isArray(result) ? result : [];
            break;
        }

        return updated;
      });

      // Remove from available components
      setAvailableComponents((prev) => {
        const newSet = new Set(prev);
        newSet.delete(component);
        return newSet;
      });

      // Update generation steps
      setGenerationSteps((prev) => {
        const existing = prev.find((s) => s.component === component);
        if (existing) {
          return prev.map((s) =>
            s.component === component
              ? {
                  ...s,
                  status: "completed" as const,
                  message: `${component} complete`,
                }
              : s
          );
        }
        return [
          ...prev,
          {
            component,
            status: "completed" as const,
            stepNumber: prev.length + 1,
            message: `${component} complete`,
          },
        ];
      });

      showToast(
        `${COMPONENT_LABELS[component]} generated successfully!`,
        "success"
      );
    } catch (err: any) {
      const errorMessage = err?.message || `Failed to generate ${component}`;
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
      setGeneratingComponent(null);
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
              availableComponents={availableComponents}
              generatingComponent={generatingComponent}
              onGenerateNextComponent={handleGenerateNextComponent}
            />
          )}
        </main>
      </div>
    </div>
  );
}
