"use client";

import { useState, useRef, useEffect } from "react";
import {
  Download,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  FileCode,
  FileType,
  MoreVertical,
  Loader2,
} from "lucide-react";
import { Documentation } from "@/lib/api/documentation";
import CodeBlock from "@/components/ui/CodeBlock";
import { MermaidDiagram } from "@/components/ui/MermaidDiagram";

interface DocumentationViewProps {
  documentation: Documentation;
  onEdit?: () => void;
  onDelete?: () => void;
  onExport?: (format: "markdown" | "html" | "pdf") => void;
  loading?: boolean;
}

/**
 * Documentation display component
 */
export function DocumentationView({
  documentation,
  onEdit,
  onDelete,
  onExport,
  loading = false,
}: DocumentationViewProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["overview", "features", "architecture", "api", "techStack"])
  );
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const toggleSection = (section: string) => {
    const newSet = new Set(expandedSections);
    if (newSet.has(section)) {
      newSet.delete(section);
    } else {
      newSet.add(section);
    }
    setExpandedSections(newSet);
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setExportMenuOpen(false);
      }
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setActionMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExport = (format: "markdown" | "html" | "pdf") => {
    setExportMenuOpen(false);
    onExport?.(format);
  };

  const SectionHeader = ({
    id,
    title,
    icon,
  }: {
    id: string;
    title: string;
    icon?: React.ReactNode;
  }) => (
    <button
      onClick={() => toggleSection(id)}
      className="w-full flex items-center justify-between p-4 glass rounded-lg border border-white/10 hover:border-white/20 transition-all"
    >
      <div className="flex items-center gap-3">
        {icon}
        <h3 className="text-white font-semibold text-lg">{title}</h3>
      </div>
      {expandedSections.has(id) ? (
        <ChevronUp className="w-5 h-5 text-white/60" />
      ) : (
        <ChevronDown className="w-5 h-5 text-white/60" />
      )}
    </button>
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header Actions */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            {documentation.type.replace(/_/g, " ")}
          </h2>
          <p className="text-white/60">
            Generated on{" "}
            {new Date(documentation.createdAt).toLocaleDateString()}
            {" • "}
            {documentation.wordCount} words • {documentation.diagramCount}{" "}
            diagrams
          </p>
        </div>

        {/* Action Buttons Group */}
        <div className="flex items-center gap-2">
          {/* Export Dropdown */}
          {onExport && (
            <div className="relative" ref={exportMenuRef}>
              <button
                onClick={() => setExportMenuOpen(!exportMenuOpen)}
                disabled={loading}
                className="px-4 py-2.5 glass rounded-lg border border-white/10 text-white hover:border-[#00E8FF] transition-all disabled:opacity-50 flex items-center gap-2 group"
                title="Export documentation"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                )}
                <span className="hidden sm:inline">Export</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    exportMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 glass-strong rounded-lg border border-white/10 shadow-xl z-50 overflow-hidden dropdown-enter">
                  <button
                    onClick={() => handleExport("markdown")}
                    disabled={loading}
                    className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-all text-left border-b border-white/10 last:border-0"
                  >
                    <FileText className="w-4 h-4 text-[#00E8FF]" />
                    <div className="flex-1">
                      <div className="font-medium">Markdown</div>
                      <div className="text-xs text-white/60">.md file</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleExport("html")}
                    disabled={loading}
                    className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-all text-left border-b border-white/10 last:border-0"
                  >
                    <FileCode className="w-4 h-4 text-[#00E8FF]" />
                    <div className="flex-1">
                      <div className="font-medium">HTML</div>
                      <div className="text-xs text-white/60">.html file</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleExport("pdf")}
                    disabled={loading}
                    className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-gradient-to-r hover:from-[#00E8FF]/20 hover:to-[#9D6CFF]/20 transition-all text-left bg-gradient-to-r from-[#00E8FF]/10 to-[#9D6CFF]/10"
                  >
                    <FileType className="w-4 h-4 text-[#9D6CFF]" />
                    <div className="flex-1">
                      <div className="font-medium">PDF</div>
                      <div className="text-xs text-white/60">.pdf file</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Edit Button */}
          {onEdit && (
            <button
              onClick={onEdit}
              disabled={loading}
              className="px-4 py-2.5 glass rounded-lg border border-white/10 text-white hover:border-[#00E8FF] hover:bg-[#00E8FF]/10 transition-all disabled:opacity-50 flex items-center gap-2 group"
              title="Edit documentation"
            >
              <Edit className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}

          {/* More Actions Menu (for mobile/compact view) */}
          {(onEdit || onDelete) && (
            <div className="relative sm:hidden" ref={actionMenuRef}>
              <button
                onClick={() => setActionMenuOpen(!actionMenuOpen)}
                disabled={loading}
                className="px-3 py-2.5 glass rounded-lg border border-white/10 text-white hover:border-white/20 transition-all disabled:opacity-50"
                title="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {actionMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 glass-strong rounded-lg border border-white/10 shadow-xl z-50 overflow-hidden dropdown-enter">
                  {onEdit && (
                    <button
                      onClick={() => {
                        setActionMenuOpen(false);
                        onEdit();
                      }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-all text-left border-b border-white/10"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        setActionMenuOpen(false);
                        onDelete();
                      }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-red-400 hover:bg-red-500/10 transition-all text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Delete Button (desktop) */}
          {onDelete && (
            <button
              onClick={onDelete}
              disabled={loading}
              className="hidden sm:flex px-4 py-2.5 glass rounded-lg border border-red-500/50 text-red-400 hover:border-red-500 hover:bg-red-500/10 transition-all disabled:opacity-50 items-center gap-2 group"
              title="Delete documentation"
            >
              <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-4">
        {/* Product Overview */}
        {documentation.productOverview && (
          <div>
            <SectionHeader id="overview" title="Product Overview" />
            {expandedSections.has("overview") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                <div className="prose prose-invert max-w-none">
                  <p className="text-white/90 whitespace-pre-wrap">
                    {documentation.productOverview}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Core Features */}
        {documentation.coreFeatures &&
          documentation.coreFeatures.length > 0 && (
            <div>
              <SectionHeader id="features" title="Core Features" />
              {expandedSections.has("features") && (
                <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10 space-y-4">
                  {documentation.coreFeatures.map(
                    (feature: any, index: number) => (
                      <div
                        key={index}
                        className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
                      >
                        <h4 className="text-white font-semibold mb-2">
                          {feature.name}
                        </h4>
                        <p className="text-white/80 mb-2">
                          {feature.description}
                        </p>
                        {feature.capabilities &&
                          feature.capabilities.length > 0 && (
                            <div>
                              <p className="text-white/60 text-sm mb-1">
                                Capabilities:
                              </p>
                              <ul className="list-disc list-inside text-white/80 space-y-1">
                                {feature.capabilities.map(
                                  (cap: string, i: number) => (
                                    <li key={i}>{cap}</li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

        {/* Technical Architecture */}
        {documentation.technicalArchitecture && (
          <div>
            <SectionHeader id="architecture" title="Technical Architecture" />
            {expandedSections.has("architecture") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                <div className="prose prose-invert max-w-none">
                  <p className="text-white/90 whitespace-pre-wrap">
                    {documentation.technicalArchitecture}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Architecture Diagrams */}
        {documentation.architectureDiagrams &&
          documentation.architectureDiagrams.length > 0 && (
            <div>
              <SectionHeader id="diagrams" title="Architecture Diagrams" />
              {expandedSections.has("diagrams") && (
                <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10 space-y-6">
                  {documentation.architectureDiagrams.map(
                    (diagram: any, index: number) => (
                      <div key={index} className="space-y-4">
                        {diagram.description && (
                          <p className="text-white/80">{diagram.description}</p>
                        )}
                        <MermaidDiagram
                          content={
                            diagram.code || diagram.content || diagram.diagram
                          }
                          title={diagram.title}
                          type={diagram.type}
                        />
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

        {/* API Reference */}
        {documentation.apiReference && (
          <div>
            <SectionHeader id="api" title="API Reference" />
            {expandedSections.has("api") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                <CodeBlock
                  code={documentation.apiReference}
                  language="markdown"
                />
              </div>
            )}
          </div>
        )}

        {/* Data Models */}
        {documentation.dataModels && (
          <div>
            <SectionHeader id="dataModels" title="Data Models" />
            {expandedSections.has("dataModels") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                <CodeBlock
                  code={documentation.dataModels}
                  language="markdown"
                />
              </div>
            )}
          </div>
        )}

        {/* Workflows */}
        {documentation.workflows && documentation.workflows.length > 0 && (
          <div>
            <SectionHeader id="workflows" title="Workflows" />
            {expandedSections.has("workflows") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10 space-y-6">
                {documentation.workflows.map((workflow: any, index: number) => (
                  <div key={index} className="space-y-4">
                    {workflow.description && (
                      <p className="text-white/80">{workflow.description}</p>
                    )}
                    {(workflow.diagram ||
                      workflow.code ||
                      workflow.content) && (
                      <MermaidDiagram
                        content={
                          workflow.diagram || workflow.code || workflow.content
                        }
                        title={workflow.name || workflow.title}
                        type="workflow"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Use Cases */}
        {documentation.useCases && documentation.useCases.length > 0 && (
          <div>
            <SectionHeader id="useCases" title="Use Cases" />
            {expandedSections.has("useCases") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10 space-y-4">
                {documentation.useCases.map((useCase: any, index: number) => (
                  <div
                    key={index}
                    className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
                  >
                    <h4 className="text-white font-semibold mb-2">
                      {useCase.title}
                    </h4>
                    <p className="text-white/80">{useCase.scenario}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Technology Stack */}
        {documentation.techStack && (
          <div>
            <SectionHeader id="techStack" title="Technology Stack" />
            {expandedSections.has("techStack") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                {Array.isArray(documentation.techStack) ? (
                  <div className="space-y-4">
                    {documentation.techStack.map(
                      (category: any, index: number) => (
                        <div key={index}>
                          <h4 className="text-white font-semibold mb-2">
                            {category.category}
                          </h4>
                          <ul className="space-y-2">
                            {category.technologies?.map(
                              (tech: any, i: number) => (
                                <li key={i} className="text-white/80">
                                  <span className="font-semibold">
                                    {tech.name}:
                                  </span>{" "}
                                  {tech.purpose}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <CodeBlock
                    code={JSON.stringify(documentation.techStack, null, 2)}
                    language="json"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Security Features */}
        {documentation.securityFeatures && (
          <div>
            <SectionHeader id="security" title="Security Features" />
            {expandedSections.has("security") && (
              <div className="mt-2 p-6 glass-strong rounded-lg border border-white/10">
                <div className="prose prose-invert max-w-none">
                  <p className="text-white/90 whitespace-pre-wrap">
                    {documentation.securityFeatures}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
