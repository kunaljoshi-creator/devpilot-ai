"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { MermaidDiagram } from "@/components/ui/MermaidDiagram";

interface ArchitectureContentProps {
  data: string;
}

/**
 * Component for displaying system architecture markdown content
 */
export function ArchitectureContent({ data }: ArchitectureContentProps) {
  return (
    <div className="space-y-4">
      <div className="glass rounded-lg p-6 prose prose-invert prose-headings:text-white prose-p:text-white/80 prose-strong:text-white prose-ul:text-white/80 prose-li:text-white/80 max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ node, ...props }) => (
              <h2
                className="text-2xl font-bold text-white mt-6 mb-4 border-b border-white/10 pb-2"
                {...props}
              />
            ),
            h3: ({ node, ...props }) => (
              <h3
                className="text-xl font-semibold text-white mt-4 mb-3"
                {...props}
              />
            ),
            h4: ({ node, ...props }) => (
              <h4
                className="text-lg font-semibold text-white mt-3 mb-2"
                {...props}
              />
            ),
            p: ({ node, ...props }) => (
              <p className="text-white/80 leading-relaxed mb-3" {...props} />
            ),
            ul: ({ node, ...props }) => (
              <ul
                className="list-disc list-inside space-y-2 text-white/80 ml-4 mb-4"
                {...props}
              />
            ),
            ol: ({ node, ...props }) => (
              <ol
                className="list-decimal list-inside space-y-2 text-white/80 ml-4 mb-4"
                {...props}
              />
            ),
            li: ({ node, ...props }) => (
              <li className="text-white/80" {...props} />
            ),
            code: ({ node, inline, ...props }: any) => {
              const match = /language-(\w+)/.exec(props.className || "");
              const isMermaid = match && match[1] === "mermaid";

              if (!inline && isMermaid) {
                return (
                  <div className="my-6">
                    <MermaidDiagram
                      content={String(props.children).replace(/\n$/, "")}
                      title={undefined} // Let MermaidDiagram handle default or hide header
                      type="flowchart"
                    />
                  </div>
                );
              }

              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  className="rounded-lg my-4"
                  {...props}
                />
              ) : (
                <code
                  className="bg-[#0A0E27] px-2 py-1 rounded text-sm text-[#00E8FF] font-mono"
                  {...props}
                />
              );
            },
            blockquote: ({ node, ...props }) => (
              <blockquote
                className="border-l-4 border-[#00E8FF] pl-4 italic text-white/70 my-4"
                {...props}
              />
            ),
            strong: ({ node, ...props }) => (
              <strong className="text-white font-semibold" {...props} />
            ),
          }}
        >
          {data}
        </ReactMarkdown>
      </div>
    </div>
  );
}
