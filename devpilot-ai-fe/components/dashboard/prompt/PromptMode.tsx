"use client";

import { AlertCircle, Zap, ZapOff, Loader2 } from "lucide-react";

interface PromptModeProps {
  prompt: string;
  setPrompt: (s: string) => void;
  onGenerate: () => void;
  loading: boolean;
  error: string | null;
  selectedComponents: Set<any>;
  setSelectedComponents: (components: Set<any>) => void;
}

/**
 * Prompt input mode component for entering architecture generation requests
 */
export function PromptMode({
  prompt,
  setPrompt,
  onGenerate,
  loading,
  error,
  selectedComponents,
  setSelectedComponents,
}: PromptModeProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          Generate Architecture
        </h2>
        <p className="text-white/60">
          Describe your system and let AI build the complete architecture
        </p>
      </div>

      {error && (
        <div className="mb-6 glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      <div className="glass-strong rounded-2xl p-8 border border-white/10">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., Build a microservices e-commerce platform with user authentication, product catalog, order management, and payment processing..."
          className="w-full h-64 bg-transparent text-white placeholder:text-white/40 text-lg outline-none resize-none mb-6"
          disabled={loading}
        />

        {/* Note: Components will be generated step-by-step after System Architecture */}
        <div className="mb-6 glass rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <span>💡</span>
            <span>
              System Architecture will be generated first, then you can choose
              which components to generate next.
            </span>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={loading || !prompt.trim()}
          className="w-full py-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-[1.02] ripple disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Architecture...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              Generate Architecture
            </>
          )}
        </button>
      </div>
    </div>
  );
}
