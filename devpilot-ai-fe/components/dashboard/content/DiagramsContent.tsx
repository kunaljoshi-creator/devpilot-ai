"use client";

import { AlertCircle } from "lucide-react";
import { MermaidDiagram } from "@/components/ui/MermaidDiagram";

interface DiagramsContentProps {
  data: any;
}

/**
 * Component for displaying Mermaid diagrams
 */
export function DiagramsContent({ data }: DiagramsContentProps) {
  let diagrams: any[] = [];

  if (Array.isArray(data)) {
    diagrams = data.filter(
      (diagram: any) =>
        diagram &&
        typeof diagram === "object" &&
        diagram.content &&
        typeof diagram.content === "string" &&
        diagram.content.trim().length > 0
    );
  } else if (data && typeof data === "object" && !Array.isArray(data)) {
    if (data.content) {
      diagrams = [data];
    } else if (data.diagrams && Array.isArray(data.diagrams)) {
      diagrams = data.diagrams;
    }
  }

  if (diagrams.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6 border border-yellow-500/30 bg-yellow-500/10">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-white font-semibold mb-1">
                No Diagrams Generated
              </h4>
              <p className="text-white/60 text-sm mb-2">
                The AI model did not generate any Mermaid diagrams. This can
                happen if:
              </p>
              <ul className="text-white/60 text-sm list-disc list-inside space-y-1">
                <li>The prompt was too vague or complex</li>
                <li>The model had difficulty parsing the request</li>
                <li>Try regenerating with a more specific prompt</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {diagrams.map((diagram, i) => {
        const content =
          typeof diagram.content === "string"
            ? diagram.content.trim()
            : String(diagram.content || "").trim();

        if (!content) {
          return null;
        }

        return (
          <MermaidDiagram
            key={i}
            content={content}
            title={diagram.title || `Diagram ${i + 1}`}
            type={diagram.type || "flowchart"}
          />
        );
      })}
    </div>
  );
}
