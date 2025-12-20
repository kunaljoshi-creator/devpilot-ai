"use client";

import { useEffect, useRef, useState } from "react";
import {
  Copy,
  Check,
  Loader2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { showToast } from "./Toast";
import { Mermaid } from "mermaid";

interface MermaidDiagramProps {
  content: string;
  title?: string;
  type?: string;
}

// Global mermaid initialization flag
let mermaidInitialized = false;

export function MermaidDiagram({ content, title, type }: MermaidDiagramProps) {
  const [copied, setCopied] = useState(false);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const diagramContainerRef = useRef<HTMLDivElement>(null);
  const [diagramId] = useState(
    () =>
      `mermaid-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}-${Math.random().toString(36).substr(2, 5)}`
  );

  // Clean and prepare Mermaid content
  const cleanMermaidContent = (rawContent: string): string => {
    if (!rawContent) return "";

    let cleaned = rawContent.trim();

    // Remove markdown code block syntax if present
    cleaned = cleaned.replace(/^```mermaid\s*/i, "");
    cleaned = cleaned.replace(/^```\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/i, "");

    // Remove any leading/trailing whitespace
    cleaned = cleaned.trim();

    return cleaned;
  };

  useEffect(() => {
    const renderMermaid = async () => {
      if (!containerRef.current || !content?.trim()) {
        setRendering(false);
        return;
      }

      try {
        setRendering(true);
        setError(null);

        // Clean the content
        const cleanedContent = cleanMermaidContent(content);

        if (!cleanedContent) {
          setError("Empty diagram content");
          setRendering(false);
          return;
        }

        // Debug logging (can be removed in production)
        console.log("Rendering Mermaid diagram:", {
          diagramId,
          contentLength: cleanedContent.length,
          preview: cleanedContent.substring(0, 100),
        });

        // Dynamically import mermaid
        const mermaid = await import("mermaid");

        // Initialize mermaid only once globally
        if (!mermaidInitialized) {
          mermaid.default.initialize({
            startOnLoad: false,
            // theme: 'dark', // Let's avoid explicit theme to let explicit variables take over or use base
            theme: "base",
            themeVariables: {
              primaryColor: "#00E8FF",
              primaryTextColor: "#ffffff",
              primaryBorderColor: "#9D6CFF",
              lineColor: "#00E8FF",
              secondaryColor: "#1A1F3A",
              tertiaryColor: "#131629",
              background: "#0A0E27",
              mainBkgColor: "#0A0E27",
              secondBkgColor: "#131629",
              textColor: "#ffffff",
              edgeLabelBackground: "#0A0E27",
              clusterBkg: "#131629",
              clusterBorder: "#00E8FF",
              defaultLinkColor: "#00E8FF",
              titleColor: "#ffffff",
              darkMode: true,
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
            gantt: {
              useMaxWidth: true,
            },
            er: {
              useMaxWidth: true,
            },
            pie: {
              useMaxWidth: true,
            },
            securityLevel: "loose",
          });
          mermaidInitialized = true;
        }

        // Clear container
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        // Use render method which is more reliable
        const result = await mermaid.default.render(diagramId, cleanedContent);

        if (!result || !result.svg) {
          throw new Error("Mermaid render returned no SVG");
        }

        if (containerRef.current) {
          // Set the SVG directly
          containerRef.current.innerHTML = result.svg;

          // Ensure SVG is visible and styled correctly
          const svgElement = containerRef.current.querySelector("svg");
          if (svgElement) {
            svgElement.style.maxWidth = "100%";
            svgElement.style.height = "auto";
            svgElement.style.display = "block";
            svgElement.style.background = "transparent";

            // Apply dark theme colors to SVG elements
            const paths = svgElement.querySelectorAll(
              "path, line, polyline, polygon, circle, ellipse, rect"
            );
            paths.forEach((el: any) => {
              const stroke = el.getAttribute("stroke");
              if (
                stroke &&
                !stroke.includes("none") &&
                stroke !== "transparent"
              ) {
                // Keep original colors but ensure visibility
                if (
                  stroke === "black" ||
                  stroke === "#000000" ||
                  stroke === "rgb(0, 0, 0)"
                ) {
                  el.setAttribute("stroke", "#00E8FF");
                }
              }

              const fill = el.getAttribute("fill");
              if (fill && !fill.includes("none") && fill !== "transparent") {
                if (
                  fill === "white" ||
                  fill === "#ffffff" ||
                  fill === "rgb(255, 255, 255)"
                ) {
                  el.setAttribute("fill", "#1A1F3A");
                } else if (
                  fill === "black" ||
                  fill === "#000000" ||
                  fill === "rgb(0, 0, 0)"
                ) {
                  el.setAttribute("fill", "#2A2F4A");
                }
              }
            });

            // Style text elements
            const texts = svgElement.querySelectorAll("text, tspan");
            texts.forEach((el: any) => {
              const fill = el.getAttribute("fill");
              if (
                !fill ||
                fill === "black" ||
                fill === "#000000" ||
                fill === "rgb(0, 0, 0)"
              ) {
                el.setAttribute("fill", "#ffffff");
              }
            });
          }
        } else {
          throw new Error("Container ref is null");
        }

        setRendering(false);
      } catch (error: any) {
        console.error("Failed to render Mermaid diagram:", error);
        setError(error?.message || "Failed to render diagram");
        setRendering(false);

        // Fallback: show the raw content in a code block
        if (containerRef.current) {
          const cleanedContent = cleanMermaidContent(content);
          containerRef.current.innerHTML = `
            <div class="p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
              <div class="flex items-center gap-2 text-red-400 mb-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <span class="font-semibold">Diagram Rendering Error</span>
              </div>
              <p class="text-white/60 text-sm mb-2">${
                error?.message || "Unknown error"
              }</p>
              <pre class="text-white/80 text-sm overflow-x-auto mt-2 bg-black/20 p-2 rounded">${cleanedContent}</pre>
            </div>
          `;
        }
      }
    };

    renderMermaid();

    // Cleanup function
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [content, diagramId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    showToast("Diagram code copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.2, 0.5));
  };

  useEffect(() => {
    if (diagramContainerRef.current) {
      diagramContainerRef.current.style.transform = `scale(${zoom})`;
      diagramContainerRef.current.style.transformOrigin = "top left";
      diagramContainerRef.current.style.transition = "transform 0.2s";
    }
  }, [zoom]);

  return (
    <div className="glass rounded-lg border border-white/5 hover:border-[#00E8FF]/30 transition-all group">
      {(title || type) && (
        <div className="flex items-center justify-between mb-4 p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            {title && (
              <h4 className="text-white font-semibold text-lg">{title}</h4>
            )}
            {type && (
              <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded uppercase">
                {type}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!rendering && !error && (
              <div className="flex items-center gap-1 glass rounded-lg p-1 border border-white/10">
                <button
                  onClick={handleZoomOut}
                  className="p-1.5 hover:bg-white/5 rounded transition-all"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4 text-white/60" />
                </button>
                <span className="text-white/60 text-xs px-2 min-w-[50px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="p-1.5 hover:bg-white/5 rounded transition-all"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4 text-white/60" />
                </button>
              </div>
            )}
            <button
              onClick={handleCopy}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
              title="Copy diagram code"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-white/60" />
              )}
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 overflow-auto">
        {rendering ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[#00E8FF] animate-spin" />
            <span className="ml-3 text-white/60">Rendering diagram...</span>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <div className="flex items-center gap-2 text-red-400 mb-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-semibold">Rendering Error</span>
            </div>
            <p className="text-white/80 text-sm mb-2">{error}</p>
            <pre className="text-white/60 text-xs overflow-x-auto bg-black/20 p-2 rounded">
              {content}
            </pre>
          </div>
        ) : (
          <div className="flex justify-center items-start overflow-auto">
            <div ref={diagramContainerRef} className="diagram-wrapper">
              <div
                ref={containerRef}
                className="mermaid-container flex justify-center items-center min-h-[200px]"
                style={{
                  backgroundColor: "transparent",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
