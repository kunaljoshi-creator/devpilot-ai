"use client";

import { ArchitectureComponent } from "@/lib/api/architecture";
import { COMPONENT_LABELS, ALL_COMPONENTS } from "../shared/constants";

interface ArchitectureComponentSelectorProps {
  selectedComponents: Set<ArchitectureComponent>;
  setSelectedComponents: (components: Set<ArchitectureComponent>) => void;
  loading: boolean;
}

/**
 * Component selector with checkboxes for choosing which architecture components to generate
 */
export function ArchitectureComponentSelector({
  selectedComponents,
  setSelectedComponents,
  loading,
}: ArchitectureComponentSelectorProps) {
  const toggleComponent = (component: ArchitectureComponent) => {
    const newSet = new Set(selectedComponents);
    if (newSet.has(component)) {
      newSet.delete(component);
    } else {
      newSet.add(component);
    }
    setSelectedComponents(newSet);
  };

  const selectAll = () => {
    setSelectedComponents(new Set(ALL_COMPONENTS));
  };

  const deselectAll = () => {
    setSelectedComponents(new Set());
  };

  return (
    <div className="mb-6 glass rounded-lg p-4 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-sm mb-1">
            Select Components to Generate
          </h3>
          <p className="text-white/60 text-xs">
            Choose which parts of the architecture to generate
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={selectAll}
            disabled={loading}
            className="text-xs px-3 py-1 glass rounded text-white hover:bg-white/5 transition-all disabled:opacity-50"
          >
            Select All
          </button>
          <button
            onClick={deselectAll}
            disabled={loading}
            className="text-xs px-3 py-1 glass rounded text-white hover:bg-white/5 transition-all disabled:opacity-50"
          >
            Deselect All
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {ALL_COMPONENTS.map((component) => (
          <label
            key={component}
            className={`flex items-center gap-2 p-3 glass rounded-lg cursor-pointer transition-all ${
              selectedComponents.has(component)
                ? 'border border-[#00E8FF] bg-[#00E8FF]/10'
                : 'border border-white/10 hover:border-white/20'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              type="checkbox"
              checked={selectedComponents.has(component)}
              onChange={() => toggleComponent(component)}
              disabled={loading}
              className="w-4 h-4 rounded border-white/20 bg-transparent text-[#00E8FF] focus:ring-[#00E8FF]"
            />
            <span className="text-white text-sm">{COMPONENT_LABELS[component]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
