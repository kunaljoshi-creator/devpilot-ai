"use client";

import { useEffect, useRef, useState, useId } from "react";
import {
  Copy,
  Check,
  Loader2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { showToast } from "./Toast";

interface MermaidDiagramProps {
  content: string;
  title?: string;
  type?: string;
}

// Global mermaid initialization flag
let mermaidInitialized = false;

/**
 * Robust Mermaid Diagram rendering component
 * Handles Mermaid v11+ with improved error handling and dark mode support
 */
export function MermaidDiagram({ content, title, type }: MermaidDiagramProps) {
  console.log(`[Mermaid] Component Render: ${title || "No Title"}`);
  const [copied, setCopied] = useState(false);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isClient, setIsClient] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const diagramContainerRef = useRef<HTMLDivElement>(null);
  const reactId = useId();

  // Create a safe diagram ID that doesn't change between server and client
  const diagramId = `mermaid-${reactId.replace(/:/g, "")}`;

  // Clean and prepare Mermaid content with auto-correction for common syntax errors
  const cleanMermaidContent = (rawContent: string): string => {
    if (!rawContent) return "";

    let cleaned = rawContent.trim();

    // Remove markdown code block syntax if present
    cleaned = cleaned.replace(/^```mermaid\s*/i, "");
    cleaned = cleaned.replace(/^```\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/i, "");

    // --- AUTO-CORRECTION LOGIC ---

    // 1. Fix ER Diagram attributes on one line: { string id, string name } -> split by comma
    // Pattern: { attribute1, attribute2 } -> split by comma and put on new lines
    cleaned = cleaned.replace(/\{([^{}]+)\}/g, (match, p1) => {
      if (p1.includes(",") && !p1.includes("\n")) {
        return (
          "{\n      " +
          p1
            .split(",")
            .map((s: string) => s.trim())
            .filter((s: string) => s.length > 0)
            .join("\n      ") +
          "\n    }"
        );
      }
      return match;
    });

    // 2. Auto-quote node labels containing special characters in square brackets []
    // Pattern: NodeID[Label with (parentheses) or :colons] -> NodeID["Label with (parentheses) or :colons"]
    cleaned = cleaned.replace(
      /([a-zA-Z0-9_-]+)\[([^"\]\n]*[()&:, ][^"\]\n]*)\]/g,
      '$1["$2"]'
    );

    // 3. Auto-quote node labels in rounded brackets ()
    // Pattern: NodeID(Label with (parentheses) or :colons) -> NodeID("Label with (parentheses) or :colons")
    cleaned = cleaned.replace(
      /([a-zA-Z0-9_-]+)\(([^"\)\n]*[()&:, ][^"\)\n]*)\)/g,
      '$1("$2")'
    );

    // 4. Auto-quote subgraph titles containing spaces or special characters if not already quoted
    cleaned = cleaned.replace(
      /^(\s*subgraph\s+)([^"\s\n][^"\n]*[\s\(\)][^"\n]*)$/gm,
      '$1"$2"'
    );

    // 5. Fix incorrect edge labels: ID1 --> ID2: Label -> ID1 -->|Label| ID2
    cleaned = cleaned.replace(
      /([a-zA-Z0-9_-]+)\s*(-{2,}>|={2,}>)\s*([a-zA-Z0-9_-]+):\s*([^ \n][^ \n]*)/g,
      "$1 $2| $4 | $3"
    );

    // 6. Fix edge labels with spaces/special chars in standard link: A -- Label --> B -> A -- "Label" --> B
    cleaned = cleaned.replace(
      /([a-zA-Z0-9_-]+)\s+(--|==)\s+([^"|\n]*[:,\(\)&\|][^"|\n\->]*)\s+(-->|==>)\s+([a-zA-Z0-9_-]+)/g,
      '$1 $2 "$3" $4 $5'
    );

    // 7. Fix labels after link: A --> B: "Label" -> A -->|Label| B
    cleaned = cleaned.replace(
      /([a-zA-Z0-9_-]+)\s*(-->|==>)\s*([a-zA-Z0-9_-]+):\s*"([^"]+)"/g,
      "$1 $2| $4 | $3"
    );

    // 8. Remove trailing semicolons which can cause parse errors
    cleaned = cleaned.replace(/;\s*$/gm, "");

    // 9. Fix style definitions with semicolons
    cleaned = cleaned.replace(/^( style [^;]+);/gm, "$1");

    // ----------------------------

    // Remove any leading/trailing whitespace
    cleaned = cleaned.trim();

    return cleaned;
  };

  // Set isClient to true after mount to avoid hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const renderMermaid = async () => {
      const container = containerRef.current;
      if (!container || !content?.trim()) {
        console.log(
          `[Mermaid] Skipping render: container=${!!container}, contentLen=${
            content?.length || 0
          }`
        );
        setRendering(false);
        return;
      }

      const cleanedContent = cleanMermaidContent(content);

      try {
        setRendering(true);
        setError(null);

        if (!cleanedContent) {
          setError("Empty diagram content");
          setRendering(false);
          return;
        }

        console.log(`[Mermaid] Starting render process for ${diagramId}`);

        // Dynamically import mermaid
        console.log(`[Mermaid] Importing mermaid module...`);
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default || (mermaidModule as any);
        console.log(
          `[Mermaid] Mermaid loaded. Keys:`,
          Object.keys(mermaidModule)
        );

        // Initialize mermaid only once globally per session
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            theme: "base",
            themeVariables: {
              // Base Theme Colors
              primaryColor: "#1E293B", // Sophisticated Slate node background
              primaryTextColor: "#F8FAFC", // Crisp white text
              primaryBorderColor: "#38BDF8", // Vibrant sky blue border
              lineColor: "#64748B", // Subdued slate lines for better focus
              secondaryColor: "#0F172A", // Darker secondary blocks
              tertiaryColor: "#1E1B4B", // Deep indigo for contrast
              background: "#050714", // Matches main app background
              mainBkgColor: "#050714",
              secondBkgColor: "#0F172A",
              textColor: "#F8FAFC",
              edgeLabelBackground: "#0F172A",
              clusterBkg: "rgba(255, 255, 255, 0.05)", // Glassmorphism for subgraphs
              clusterBorder: "#334155",
              defaultLinkColor: "#38BDF8",
              titleColor: "#F8FAFC",
              darkMode: true,

              // Sequence Diagram Specific (Pro Palette)
              actorBkg: "#38BDF8", // Cyan/Sky actor boxes
              actorBorder: "#0EA5E9",
              actorTextColor: "#0F172A", // FORCE dark text for readability
              actorLineColor: "#38BDF8",
              signalColor: "#CBD5E1",
              signalTextColor: "#F8FAFC",
              labelTextColor: "#CBD5E1",
              loopTextColor: "#F8FAFC",
              noteTextColor: "#0F172A",
              noteBkgColor: "#FDE047", // Classic yellow note

              // ER Diagram & Others
              attributeTextColor: "#F8FAFC",
              attributeFillColor: "#1E293B",
            },
            flowchart: {
              useMaxWidth: true,
              htmlLabels: true,
              curve: "basis",
              padding: 20,
            },
            sequence: {
              useMaxWidth: true,
              showSequenceNumbers: false,
              boxMargin: 10,
              noteMargin: 10,
              messageMargin: 35,
              mirrorActors: false,
              bottomMarginAdj: 1,
            },
            securityLevel: "loose",
            suppressErrorRendering: true,
            themeCSS: `
              /* Modern Typography */
              text, tspan, .label { 
                font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
                letter-spacing: -0.01em !important;
              }

              /* Sequence Diagram Actor Blocks */
              .actor-box, .actor {
                stroke-width: 2px !important;
                rx: 8px !important;
                ry: 8px !important;
              }
              
              .actor text, .actor tspan { 
                fill: #0F172A !important; 
                font-weight: 600 !important;
              }

              /* Node styling for flowcharts */
              .node rect, .node polygon, .node circle, .node ellipse {
                stroke-width: 1.5px !important;
                filter: drop-shadow(0 4px 6px rgba(0,0,0,0.2));
              }

              /* Specific coloring overrides for primary nodes */
              .node rect[fill="#1E293B"] {
                 stroke: #38BDF8 !important;
              }

              /* ER Diagram Entities */
              .er.entityBox {
                fill: #1E293B !important;
                stroke: #38BDF8 !important;
                stroke-width: 2px !important;
              }
              .er.entityLabel {
                fill: #F8FAFC !important;
                font-weight: 700 !important;
              }

              /* Note improvements */
              .note {
                stroke: #EAB308 !important;
                stroke-width: 1px !important;
              }
              .note-box {
                rx: 4px !important;
                ry: 4px !important;
              }
              .note text, .note tspan {
                fill: #0F172A !important;
                font-weight: 450 !important;
              }
              
              /* Edge path styling */
              .edgePath path {
                stroke: #64748B !important;
                stroke-width: 1.5px !important;
              }
              .arrowheadPath {
                fill: #64748B !important;
              }
              
              /* Tooltip-like edge labels */
              .edgeLabel rect {
                fill: #0F172A !important;
                rx: 4px !important;
                ry: 4px !important;
              }
              .edgeLabel text {
                fill: #94A3B8 !important;
              }
            `,
          });
          mermaidInitialized = true;
          console.log("[Mermaid] Initialized successfully");
        }

        // Clear container before rendering
        if (container) {
          container.innerHTML = "";
        }

        // Render diagram - Mermaid v11 returns { svg, bindFunctions }
        let svg = "";
        try {
          const renderResult = await mermaid.render(diagramId, cleanedContent);
          svg =
            typeof renderResult === "string" ? renderResult : renderResult.svg;
          console.log(
            `[Mermaid] Render successful. SVG length: ${svg?.length}`
          );
        } catch (renderErr: any) {
          console.error(`[Mermaid] mermaid.render error:`, renderErr);
          throw renderErr;
        }

        if (!svg) {
          throw new Error("Mermaid render returned no SVG content");
        }

        if (container) {
          container.innerHTML = svg;

          const svgElement = container.querySelector("svg");
          if (svgElement) {
            console.log(`[Mermaid] SVG injected. Setting visibility fixes.`);
            // Apply essential layout styles
            svgElement.setAttribute("width", "100%");
            svgElement.style.maxWidth = "100%";
            svgElement.style.height = "auto";
            svgElement.style.display = "block";
            svgElement.style.background = "transparent";

            // Force visibility!
            svgElement.style.visibility = "visible";
            svgElement.style.opacity = "1";

            // Dark mode cleanup for SVG elements
            const styledElements = svgElement.querySelectorAll(
              "path, line, polyline, polygon, circle, ellipse, rect, text, tspan"
            );

            styledElements.forEach((el: any) => {
              const stroke = el.getAttribute("stroke");
              const fill = el.getAttribute("fill");
              const tagName = el.tagName.toLowerCase();

              // Fix strokes for visibility
              if (
                stroke &&
                (stroke === "black" ||
                  stroke === "#000000" ||
                  stroke === "rgb(0, 0, 0)" ||
                  stroke === "#00E8FF")
              ) {
                el.setAttribute("stroke", "#38BDF8");
              }

              // Fix text visibility
              if (tagName === "text" || tagName === "tspan") {
                // Determine what the text is sitting on if possible
                // For simplicity, we'll use a contrast-aware approach
                if (!fill || fill === "black" || fill === "#000000") {
                  el.setAttribute("fill", "#ffffff");
                }

                // Special case: text on bright backgrounds should be dark
                const parent = el.parentElement;
                if (parent) {
                  // Check for actor boxes in sequence diagrams or nodes in flowcharts
                  const hasBackground = parent.querySelector(
                    "rect, polygon, circle, ellipse"
                  );
                  const bgFill = hasBackground?.getAttribute("fill");

                  if (
                    bgFill === "#38BDF8" ||
                    bgFill === "rgb(56, 189, 248)" ||
                    bgFill === "#0EA5E9" ||
                    parent.classList.contains("actor") ||
                    parent.parentElement?.classList.contains("actor")
                  ) {
                    el.setAttribute("fill", "#050714");
                    el.style.fill = "#050714";
                  } else if (
                    bgFill === "#1E293B" ||
                    bgFill === "rgb(30, 41, 59)"
                  ) {
                    el.setAttribute("fill", "#F8FAFC");
                    el.style.fill = "#F8FAFC";
                  }
                }

                el.style.fontFamily = "Inter, sans-serif";
              } else if (fill) {
                if (
                  fill === "white" ||
                  fill === "#ffffff" ||
                  fill === "rgb(255, 255, 255)"
                ) {
                  el.setAttribute("fill", "#131629");
                } else if (
                  fill === "black" ||
                  fill === "#000000" ||
                  fill === "#00E8FF"
                ) {
                  el.setAttribute("fill", "#1E293B");
                  el.setAttribute("fill-opacity", "0.8");
                }
              }
            });
          }
          console.log(`[Mermaid] Successfully rendered diagram ${diagramId}`);
        }
      } catch (err: any) {
        console.error(`[Mermaid] Render error for ${diagramId}:`, err);
        setError(err?.message || "Failed to render diagram");
      } finally {
        setRendering(false);
      }
    };

    renderMermaid();
  }, [content, diagramId, title, type, isClient]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    showToast("Diagram code copied", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5));

  useEffect(() => {
    if (diagramContainerRef.current) {
      diagramContainerRef.current.style.transform = `scale(${zoom})`;
      diagramContainerRef.current.style.transformOrigin = "top left";
    }
  }, [zoom]);

  if (!isClient) return null;

  return (
    <div className="glass rounded-xl border border-white/5 hover:border-[#00E8FF]/20 transition-all group overflow-hidden">
      {(title || type) && (
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <h4 className="text-white font-medium">
              {title || `Diagram: ${type || "System"}`}
            </h4>
            {type && (
              <span className="text-[10px] text-white/40 bg-white/5 px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                {type}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!rendering && !error && (
              <div className="flex items-center gap-1 glass rounded-lg p-1 border border-white/10">
                <button
                  onClick={handleZoomOut}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4 text-white/60" />
                </button>
                <span className="text-white/60 text-[10px] px-1 w-10 text-center font-mono">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4 text-white/60" />
                </button>
              </div>
            )}
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-white/10 rounded transition-all"
              title="Copy source"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-white/40" />
              )}
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#050714] min-h-[100px] relative">
        {rendering && (
          <div className="absolute inset-0 flex flex-col items-center justify-center py-24 gap-4 bg-[#050714] z-10">
            <Loader2 className="w-8 h-8 text-[#00E8FF] animate-spin" />
            <span className="text-white/40 text-sm font-medium">
              Visualizing architecture...
            </span>
          </div>
        )}

        {error ? (
          <div className="p-8">
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-3 text-red-400 mb-2">
                <AlertCircle className="w-5 h-5" />
                <span className="font-bold">Rendering Error</span>
              </div>
              <p className="text-white/70 text-sm mb-4 leading-relaxed">
                {error}
              </p>
              <div className="bg-black/40 rounded-lg p-4 font-mono text-xs text-white/50 overflow-x-auto whitespace-pre">
                {cleanMermaidContent(content)}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`p-6 overflow-auto custom-scrollbar transition-opacity duration-300 ${
              rendering ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="flex justify-center min-h-[200px]">
              <div ref={diagramContainerRef} className="w-full">
                <div
                  ref={containerRef}
                  className="mermaid-render-container flex justify-center w-full"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
