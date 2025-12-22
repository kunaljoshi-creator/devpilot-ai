"use client";

import { ArchitectureComponent } from "@/lib/api/architecture";
import { COMPONENT_LABELS } from "../shared/constants";
import { Loader2, Zap } from "lucide-react";

interface NextComponentSelectorProps {
  availableComponents: Set<ArchitectureComponent>;
  generatingComponent: ArchitectureComponent | null;
  onSelect: (component: ArchitectureComponent) => void;
}

/**
 * Component selector showing available components to generate next
 */
export function NextComponentSelector({
  availableComponents,
  generatingComponent,
  onSelect,
}: NextComponentSelectorProps) {
  if (availableComponents.size === 0) {
    return null;
  }

  const components = Array.from(availableComponents);

  return (
    <div className="mb-6 glass-strong rounded-xl p-6 border border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-[#00E8FF]" />
        <h3 className="text-white font-semibold text-lg">
          What would you like to generate next?
        </h3>
      </div>
      <p className="text-white/60 text-sm mb-4">
        Select a component to generate. You can generate them one at a time to manage backend load.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {components.map((component) => {
          const isGenerating = generatingComponent === component;
          return (
            <button
              key={component}
              onClick={() => !isGenerating && onSelect(component)}
              disabled={isGenerating || !!generatingComponent}
              className={`p-4 glass rounded-lg border transition-all text-left ${
                isGenerating
                  ? "border-[#00E8FF]/50 bg-[#00E8FF]/10"
                  : "border-white/10 hover:border-[#00E8FF]/30 hover:bg-[#00E8FF]/5"
              } ${isGenerating || generatingComponent ? "cursor-wait" : "cursor-pointer"}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium text-sm">
                  {COMPONENT_LABELS[component]}
                </span>
                {isGenerating && (
                  <Loader2 className="w-4 h-4 text-[#00E8FF] animate-spin" />
                )}
              </div>
              <p className="text-white/40 text-xs">
                {isGenerating ? "Generating..." : "Click to generate"}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
