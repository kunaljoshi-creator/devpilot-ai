"use client";

import { Zap, Loader2, Check, AlertCircle } from "lucide-react";
import { GenerationStep } from "../types";
import { COMPONENT_LABELS } from "../constants";

interface ProgressTrackerProps {
  loading: boolean;
  useStreaming: boolean;
  streamingProgress: number;
  streamingMessage: string;
  generationSteps: GenerationStep[];
  currentStep: number;
  totalSteps: number;
}

/**
 * Progress tracker component showing step-by-step generation progress with todo list
 */
export function ProgressTracker({
  loading,
  useStreaming,
  streamingProgress,
  streamingMessage,
  generationSteps,
  currentStep,
  totalSteps,
}: ProgressTrackerProps) {
  if (!loading || !useStreaming || generationSteps.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 glass-strong rounded-xl p-4 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#00E8FF]" />
          <span className="text-white font-semibold text-sm">
            Generation Progress
          </span>
        </div>
        <span className="text-white/60 text-sm">
          Step {currentStep} of {totalSteps} ({streamingProgress}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] transition-all duration-300 ease-out"
          style={{ width: `${streamingProgress}%` }}
        />
      </div>

      {/* Todo List */}
      <div className="space-y-2">
        {generationSteps.map((step) => (
          <div
            key={step.component}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
              step.status === 'completed'
                ? 'bg-green-500/10 border-green-500/30'
                : step.status === 'in_progress'
                ? 'bg-[#00E8FF]/10 border-[#00E8FF]/30'
                : step.status === 'error'
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex-shrink-0">
              {step.status === 'completed' ? (
                <Check className="w-5 h-5 text-green-400" />
              ) : step.status === 'in_progress' ? (
                <Loader2 className="w-5 h-5 text-[#00E8FF] animate-spin" />
              ) : step.status === 'error' ? (
                <AlertCircle className="w-5 h-5 text-red-400" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-white/30" />
              )}
            </div>
            <div className="flex-1">
              <div className="text-white font-medium text-sm">
                {step.stepNumber}. {COMPONENT_LABELS[step.component]}
              </div>
              {step.message && (
                <div className="text-white/60 text-xs mt-1">
                  {step.message}
                </div>
              )}
            </div>
            <div className="text-xs text-white/40">
              {step.status === 'completed' && '✓'}
              {step.status === 'in_progress' && '⟳'}
              {step.status === 'error' && '✗'}
              {step.status === 'pending' && '○'}
            </div>
          </div>
        ))}
      </div>

      {streamingMessage && (
        <p className="text-white/60 text-xs mt-3 flex items-center gap-2">
          <Loader2 className="w-3 h-3 animate-spin" />
          {streamingMessage}
        </p>
      )}
    </div>
  );
}
