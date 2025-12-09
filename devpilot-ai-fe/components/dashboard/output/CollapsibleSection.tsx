"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { ReactNode } from "react";

interface CollapsibleSectionProps {
  icon: ReactNode;
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/**
 * Collapsible section component for organizing architecture content
 */
export function CollapsibleSection({
  icon,
  title,
  isExpanded,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <div className="glass-strong rounded-xl border border-white/10 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 flex items-center justify-center text-[#00E8FF]">
            {icon}
          </div>
          <span className="text-lg font-semibold text-white">{title}</span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-white/60" />
        ) : (
          <ChevronDown className="w-5 h-5 text-white/60" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 py-4 border-t border-white/10">{children}</div>
      )}
    </div>
  );
}
