"use client";

import { useState } from "react";
import { FileCode, Copy, Check } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface CodeContentProps {
  data: any[];
}

/**
 * Component for displaying generated backend code
 */
export function CodeContent({ data }: CodeContentProps) {
  const codeTemplates = Array.isArray(data) ? data : [];
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (codeTemplates.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <p className="text-white/60 text-sm">
            No code templates generated. The model may have returned invalid
            data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {codeTemplates.map((code, i) => (
        <div
          key={i}
          className="glass rounded-lg p-6 border border-white/5 hover:border-[#00E8FF]/30 transition-all group"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <FileCode className="w-4 h-4 text-[#00E8FF]" />
                <code className="text-white font-mono text-sm">
                  {code.filePath}
                </code>
              </div>
              {code.description && (
                <p className="text-white/60 text-sm mt-1">{code.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded uppercase">
                {code.language || "text"}
              </span>
              <button
                onClick={() => copyToClipboard(code.content, i)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
              >
                {copiedIndex === i ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-white/60" />
                )}
              </button>
            </div>
          </div>
          <div className="bg-[#0A0E27] border border-white/5 rounded-lg overflow-hidden">
            <SyntaxHighlighter
              language={code.language?.toLowerCase() || "typescript"}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: "1rem",
                background: "#0A0E27",
                fontSize: "0.875rem",
              }}
            >
              {code.content}
            </SyntaxHighlighter>
          </div>
        </div>
      ))}
    </div>
  );
}
