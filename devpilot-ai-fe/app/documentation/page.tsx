"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  generateDocumentation,
  getDocumentation,
  deleteDocumentation,
  exportDocumentation,
  Documentation,
  DocumentationType,
} from "@/lib/api/documentation";
import { showToast } from "@/components/ui/Toast";
import { DashboardLayout } from "@/components/dashboard/layout/DashboardLayout";
import { DocumentationPrompt } from "@/components/documentation/DocumentationPrompt";
import { DocumentationView } from "@/components/documentation/DocumentationView";

export default function DocumentationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [darkMode, setDarkMode] = useState(true);
  const [mode, setMode] = useState<"prompt" | "view">("prompt");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documentation, setDocumentation] = useState<Documentation | null>(
    null
  );

  // Form state
  const [projectId, setProjectId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [docType, setDocType] = useState<DocumentationType>("COMPREHENSIVE");
  const [options, setOptions] = useState({
    includeDiagrams: true,
    includeUseCases: true,
    includeWorkflows: true,
    includeTechStack: true,
    includeSecurity: false,
    includeDeployment: false,
    includeAPI: true,
    includeTroubleshooting: false,
    includeContributing: false,
  });

  // Check for projectId from URL params
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlProjectId = searchParams.get("projectId");
      if (urlProjectId) {
        setProjectId(urlProjectId);
      }
    }
  }, [searchParams]);

  // Check for existing documentation
  useEffect(() => {
    const loadExistingDocumentation = async () => {
      if (!projectId.trim()) return;

      try {
        setLoading(true);
        const doc = await getDocumentation(projectId);
        setDocumentation(doc);
        setMode("view");
      } catch (err: any) {
        // Documentation doesn't exist yet, that's okay
        if (
          err?.message?.includes("404") ||
          err?.message?.includes("not found")
        ) {
          setMode("prompt");
        } else {
          setError(err?.message || "Failed to load documentation");
          showToast(err?.message || "Failed to load documentation", "error");
        }
      } finally {
        setLoading(false);
      }
    };

    if (projectId.trim()) {
      loadExistingDocumentation();
    }
  }, [projectId]);

  const handleGenerate = async () => {
    if (!prompt.trim() && !projectId.trim()) {
      setError("Please enter a system description or project ID");
      showToast("Please enter a system description or project ID", "warning");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const doc = await generateDocumentation({
        ...(projectId.trim() && { projectId: projectId.trim() }),
        ...(prompt.trim() && { prompt: prompt.trim() }),
        type: docType,
        options,
      });

      setDocumentation(doc);
      setMode("view");
      showToast("Documentation generated successfully!", "success");
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to generate documentation";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: "markdown" | "html" | "pdf") => {
    if (!documentation) return;

    setLoading(true);
    try {
      const blob = await exportDocumentation(documentation.id, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const extension =
        format === "markdown" ? "md" : format === "html" ? "html" : "pdf";
      a.download = `documentation-${documentation.id}.${extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast(`Documentation exported as ${format.toUpperCase()}`, "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to export documentation", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!documentation) return;

    // Better confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete this documentation?\n\n"${documentation.type.replace(
        /_/g,
        " "
      )}"\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);
    try {
      await deleteDocumentation(documentation.id);
      setDocumentation(null);
      setMode("prompt");
      showToast("Documentation deleted successfully", "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to delete documentation", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    // For now, just switch back to prompt mode
    // In the future, you could implement an edit form
    setMode("prompt");
  };

  const handleNewDocumentation = () => {
    setDocumentation(null);
    setMode("prompt");
    setError(null);
  };

  return (
    <DashboardLayout>
      <div className="h-screen flex flex-col relative overflow-hidden">
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
          {mode === "prompt" ? (
            <div className="flex-1 flex flex-col justify-center">
              <DocumentationPrompt
                projectId={projectId}
                setProjectId={setProjectId}
                prompt={prompt}
                setPrompt={setPrompt}
                docType={docType}
                setDocType={setDocType}
                options={options}
                setOptions={setOptions}
                onGenerate={handleGenerate}
                loading={loading}
                error={error}
              />
            </div>
          ) : (
            <div className="p-8">
              {documentation && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <button
                      onClick={handleNewDocumentation}
                      className="px-4 py-2 bg-[#3a3a3a] rounded-lg text-white hover:bg-[#4a4a4a] transition-all"
                    >
                      ← New Generation
                    </button>
                  </div>

                  <DocumentationView
                    documentation={documentation}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onExport={handleExport}
                    loading={loading}
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </DashboardLayout>
  );
}
