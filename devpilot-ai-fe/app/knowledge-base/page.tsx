"use client";

import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Send,
  FileCode,
  ExternalLink,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Code2,
  Zap,
  ZapOff,
  Search,
  History,
  BookOpen,
  Sparkles,
  X,
  ChevronRight,
  GitBranch,
  FolderOpen,
  MessageSquare,
  Star,
} from "lucide-react";
import Link from "next/link";
import {
  queryRAG,
  streamRAGQuery,
  RAGQueryResponse,
  RAGStreamingCallbacks,
  indexRAG,
  RAGIndexResponse,
} from "@/lib/api/rag";
import { showToast } from "@/components/ui/Toast";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  role: "user" | "assistant";
  content: string;
  references?: Array<{
    file: string;
    lines: string;
    snippet: string;
    score?: number;
  }>;
  timestamp: Date;
  id: string;
}

export default function RAGQA() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        '👋 Welcome to DevPilot AI Code Q&A!\n\nI can help you understand any codebase. To get started:\n\n1. **Index a repository** using the Repo Analyzer\n2. **Ask questions** about the code\n3. Get **detailed answers** with code references\n\nTry asking questions like:\n- "How does authentication work?"\n- "Where is the main API handler?"\n- "Explain the database schema"\n- "What error handling patterns are used?"',
      references: [],
      timestamp: new Date(),
      id: "welcome",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [indexId, setIndexId] = useState<string | null>(null);
  const [repoUrl, setRepoUrl] = useState<string | null>(null);
  const [useStreaming, setUseStreaming] = useState(true);
  const [showIndexModal, setShowIndexModal] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [indexUrl, setIndexUrl] = useState("");
  const [indexBranch, setIndexBranch] = useState("");
  const [indexGithubToken, setIndexGithubToken] = useState("");
  const [conversationHistory, setConversationHistory] = useState<Message[][]>(
    []
  );
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load saved indexId and repoUrl from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedIndexId = localStorage.getItem("ragIndexId");
      const savedRepoUrl = localStorage.getItem("ragRepoUrl");
      if (savedIndexId) setIndexId(savedIndexId);
      if (savedRepoUrl) setRepoUrl(savedRepoUrl);
    }
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleIndex = async () => {
    if (!indexUrl.trim()) {
      showToast("Please enter a GitHub repository URL", "warning");
      return;
    }

    setIndexing(true);
    setError(null);

    try {
      const response: RAGIndexResponse = await indexRAG({
        repoPath: indexUrl,
        branch: indexBranch || undefined,
        githubToken: indexGithubToken || undefined,
        chunkSize: 1000,
        chunkOverlap: 200,
      });

      setIndexId(response.indexId);
      setRepoUrl(indexUrl);

      // Save to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("ragIndexId", response.indexId);
        localStorage.setItem("ragRepoUrl", indexUrl);
      }

      setShowIndexModal(false);
      showToast(
        `Repository indexed! ${response.chunksIndexed} chunks processed.`,
        "success"
      );

      // Add welcome message
      setMessages([
        {
          role: "assistant",
          content: `✅ **Repository Indexed Successfully!**\n\nI've indexed **${response.filesProcessed} files** with **${response.chunksIndexed} code chunks**.\n\nYou can now ask questions about this codebase. Try:\n- "How does the authentication work?"\n- "Show me the main API routes"\n- "Explain the database structure"\n- "What testing patterns are used?"`,
          references: [],
          timestamp: new Date(),
          id: `indexed-${Date.now()}`,
        },
      ]);
    } catch (err: any) {
      const errorMsg = err.message || "Failed to index repository";
      setError(errorMsg);
      showToast(errorMsg, "error");
    } finally {
      setIndexing(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim() || loading) return;

    if (!indexId) {
      setShowIndexModal(true);
      showToast("Please index a repository first", "warning");
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: message,
      references: [],
      timestamp: new Date(),
      id: `user-${Date.now()}`,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);
    setError(null);

    if (useStreaming) {
      // Streaming mode
      let streamingAnswer = "";
      const assistantMessage: Message = {
        role: "assistant",
        content: "",
        references: [],
        timestamp: new Date(),
        id: `assistant-${Date.now()}`,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      const callbacks: RAGStreamingCallbacks = {
        onAnswer: (answer: string) => {
          streamingAnswer = answer;
          setMessages((prev) => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            if (lastIndex >= 0 && updated[lastIndex].role === "assistant") {
              updated[lastIndex] = {
                ...updated[lastIndex],
                content: answer,
              };
            }
            return updated;
          });
        },
        onChunks: (chunks) => {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            if (lastIndex >= 0 && updated[lastIndex].role === "assistant") {
              updated[lastIndex] = {
                ...updated[lastIndex],
                references: chunks.map((chunk) => ({
                  file: chunk.filePath,
                  lines: `${chunk.startLine}-${chunk.endLine}`,
                  snippet:
                    chunk.content.substring(0, 200) +
                    (chunk.content.length > 200 ? "..." : ""),
                  score: chunk.score,
                })),
              };
            }
            return updated;
          });
        },
        onComplete: (response: RAGQueryResponse) => {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            if (lastIndex >= 0 && updated[lastIndex].role === "assistant") {
              updated[lastIndex] = {
                role: "assistant",
                content: response.answer,
                references: response.chunks.map((chunk) => ({
                  file: chunk.filePath,
                  lines: `${chunk.startLine}-${chunk.endLine}`,
                  snippet:
                    chunk.content.substring(0, 200) +
                    (chunk.content.length > 200 ? "..." : ""),
                  score: chunk.score,
                })),
                timestamp: new Date(),
                id: updated[lastIndex].id,
              };
            }
            return updated;
          });
          showToast("Response received", "success");
          setLoading(false);
        },
        onError: (errorMsg: string) => {
          setError(errorMsg);
          showToast(errorMsg, "error");
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: `❌ **Error**\n\n${errorMsg}\n\nPlease try again or re-index the repository.`,
              references: [],
              timestamp: new Date(),
              id: `error-${Date.now()}`,
            },
          ]);
          setLoading(false);
        },
      };

      try {
        await streamRAGQuery(
          {
            question: message,
            indexId,
            maxResults: 5,
          },
          callbacks
        );
      } catch (err: any) {
        const errorMsg = err.message || "Failed to stream response";
        setError(errorMsg);
        showToast(errorMsg, "error");
        setLoading(false);
      }
    } else {
      // Non-streaming mode
      try {
        const response = await queryRAG({
          question: message,
          indexId,
          maxResults: 5,
        });

        const aiResponse: Message = {
          role: "assistant",
          content: response.answer,
          references: response.chunks.map((chunk) => ({
            file: chunk.filePath,
            lines: `${chunk.startLine}-${chunk.endLine}`,
            snippet:
              chunk.content.substring(0, 200) +
              (chunk.content.length > 200 ? "..." : ""),
            score: chunk.score,
          })),
          timestamp: new Date(),
          id: `assistant-${Date.now()}`,
        };

        setMessages((prev) => [...prev, aiResponse]);
        showToast("Response received", "success");
      } catch (err: any) {
        const errorMsg = err.message || "Failed to get response";
        setError(errorMsg);
        showToast(errorMsg, "error");
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `❌ **Error**\n\n${errorMsg}\n\nPlease try again or re-index the repository.`,
            references: [],
            timestamp: new Date(),
            id: `error-${Date.now()}`,
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
  };

  const quickQuestions = [
    "How does authentication work?",
    "Show me the main API routes",
    "Explain the database structure",
    "What error handling patterns are used?",
    "How is data validation implemented?",
    "Where are the utility functions?",
  ];

  const handleQuickQuestion = (question: string) => {
    setMessage(question);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#0A0E27] flex">
      {/* Left Sidebar */}
      <aside className="w-80 glass-strong border-r border-white/10 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Dashboard</span>
          </Link>
          <h2 className="text-xl font-bold text-white mb-2">Code Q&A</h2>
          <p className="text-white/60 text-sm">
            Ask questions about your codebase
          </p>
        </div>

        {/* Repository Info */}
        {repoUrl && (
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <GitBranch className="w-4 h-4 text-[#00E8FF]" />
              <span className="text-white font-semibold text-sm">
                Indexed Repository
              </span>
            </div>
            <div className="glass rounded-lg p-3">
              <code className="text-xs text-[#00E8FF] break-all">
                {repoUrl}
              </code>
            </div>
            <button
              onClick={() => setShowIndexModal(true)}
              className="mt-2 w-full text-xs px-3 py-1.5 glass rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all"
            >
              Change Repository
            </button>
          </div>
        )}

        {/* Quick Questions */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-white font-semibold mb-3 text-sm">
            Quick Questions
          </h3>
          <div className="space-y-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleQuickQuestion(q)}
                className="w-full text-left px-4 py-3 glass rounded-lg text-white hover:bg-white/5 transition-all border border-white/10 hover:border-[#00E8FF]/50 text-sm"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="p-4 border-t border-white/10 space-y-4">
          {/* Streaming Toggle */}
          <div className="glass rounded-lg p-4 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {useStreaming ? (
                  <Zap className="w-4 h-4 text-[#00E8FF]" />
                ) : (
                  <ZapOff className="w-4 h-4 text-white/60" />
                )}
                <span className="text-white font-semibold text-sm">
                  Streaming
                </span>
              </div>
              <button
                onClick={() => setUseStreaming(!useStreaming)}
                className={`relative w-12 h-6 rounded-full transition-all ${
                  useStreaming
                    ? "bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]"
                    : "bg-white/20"
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                    useStreaming ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <p className="text-white/60 text-xs">
              {useStreaming
                ? "Real-time streaming responses"
                : "Wait for complete response"}
            </p>
          </div>

          {!indexId && (
            <div className="glass rounded-lg p-4 border border-yellow-500/50 bg-yellow-500/10">
              <AlertCircle className="w-5 h-5 text-yellow-500 mb-2" />
              <p className="text-yellow-400 text-xs">
                Index a repository first to enable Q&A
              </p>
              <button
                onClick={() => setShowIndexModal(true)}
                className="mt-3 w-full px-3 py-2 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-lg text-white text-sm font-semibold hover:shadow-neon-cyan transition-all"
              >
                Index Repository
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="glass-strong border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold gradient-text">Code Q&A</h1>
            <p className="text-white/60 text-sm mt-1">
              {indexId
                ? "Ask questions about your codebase"
                : "Index a repository to get started"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!indexId && (
              <button
                onClick={() => setShowIndexModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-lg text-white font-semibold hover:shadow-neon-cyan transition-all flex items-center gap-2"
              >
                <FolderOpen className="w-4 h-4" />
                Index Repository
              </button>
            )}
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Sparkles className="w-4 h-4 text-[#00E8FF]" />
              <span className="text-sm text-white">AI Powered</span>
            </div>
          </div>
        </header>

        {error && (
          <div className="mx-6 mt-4 glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {loading && (
            <div className="max-w-3xl mr-auto">
              <div className="glass rounded-2xl p-4 border border-white/10 flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-[#00E8FF] animate-spin" />
                <span className="text-white/60">
                  {useStreaming ? "Streaming response..." : "Thinking..."}
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="glass-strong border-t border-white/10 p-6">
          <div className="max-w-4xl mx-auto flex gap-4">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && !e.shiftKey && handleSend()
              }
              placeholder={
                indexId
                  ? "Ask a question about your code..."
                  : "Index a repository first..."
              }
              className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
              disabled={loading || !indexId}
            />
            <button
              onClick={handleSend}
              disabled={loading || !message.trim() || !indexId}
              className="px-6 py-3 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-105 ripple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Send
                  <Send className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Code References */}
      {messages.some((m) => m.references && m.references.length > 0) && (
        <aside className="w-96 glass-strong border-l border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#00E8FF]" />
              Code References
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages
              .filter((m) => m.references && m.references.length > 0)
              .flatMap((m) => m.references || [])
              .map((ref, i) => (
                <CodeReference key={i} reference={ref} />
              ))}
          </div>
        </aside>
      )}

      {/* Index Modal */}
      {showIndexModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="glass-strong rounded-2xl border border-white/10 p-6 max-w-2xl w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Index Repository</h3>
              <button
                onClick={() => setShowIndexModal(false)}
                className="p-1 hover:bg-white/5 rounded transition-all"
              >
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white font-semibold mb-2 text-sm">
                  GitHub Repository URL
                </label>
                <input
                  type="text"
                  value={indexUrl}
                  onChange={(e) => setIndexUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="w-full px-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2 text-sm">
                  Branch (optional)
                </label>
                <input
                  type="text"
                  value={indexBranch}
                  onChange={(e) => setIndexBranch(e.target.value)}
                  placeholder="main"
                  className="w-full px-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2 text-sm">
                  GitHub Token (optional, for private repos)
                </label>
                <input
                  type="password"
                  value={indexGithubToken}
                  onChange={(e) => setIndexGithubToken(e.target.value)}
                  placeholder="ghp_..."
                  className="w-full px-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleIndex}
                disabled={indexing || !indexUrl.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-lg text-white font-semibold hover:shadow-neon-cyan transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {indexing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Indexing...
                  </>
                ) : (
                  <>
                    <FolderOpen className="w-5 h-5" />
                    Index Repository
                  </>
                )}
              </button>
              <button
                onClick={() => setShowIndexModal(false)}
                className="px-4 py-3 glass rounded-lg text-white hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    showToast("Message copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`max-w-3xl ${message.role === "user" ? "ml-auto" : "mr-auto"}`}
    >
      <div
        className={`glass rounded-2xl p-4 relative group ${
          message.role === "user"
            ? "bg-[#00E8FF]/10 border border-[#00E8FF]/30"
            : "border border-white/10"
        }`}
      >
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
          title="Copy message"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-white/60" />
          )}
        </button>

        <div className="space-y-3">
          {message.role === "assistant" ? (
            <div className="prose prose-invert prose-headings:text-white prose-p:text-white/90 prose-strong:text-white prose-ul:text-white/90 prose-li:text-white/90 prose-code:text-[#00E8FF] max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code: ({
                    node,
                    inline,
                    className,
                    children,
                    ...props
                  }: any) => {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg my-4"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    ) : (
                      <code
                        className="bg-[#0A0E27] px-2 py-1 rounded text-sm text-[#00E8FF] font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-white whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          )}
        </div>

        {message.references && message.references.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Code2 className="w-4 h-4 text-[#00E8FF]" />
              <div className="text-white/60 text-xs font-semibold">
                Referenced Files ({message.references.length}):
              </div>
            </div>
            <div className="space-y-2">
              {message.references
                .sort((a, b) => (b.score || 0) - (a.score || 0))
                .map((ref, i) => (
                  <a
                    key={i}
                    href={`#ref-${i}`}
                    className="block glass rounded-lg p-2 hover:bg-white/5 transition-all border border-white/5 hover:border-[#00E8FF]/30 group"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <FileCode className="w-4 h-4 text-[#00E8FF] flex-shrink-0" />
                      <span className="text-[#00E8FF] font-mono text-xs flex-1 truncate">
                        {ref.file}
                      </span>
                      <span className="text-white/40 text-xs">
                        ({ref.lines})
                      </span>
                      {ref.score && (
                        <span className="text-xs text-white/40 bg-white/5 px-1.5 py-0.5 rounded">
                          {(ref.score * 100).toFixed(0)}%
                        </span>
                      )}
                      <ExternalLink className="w-3 h-3 text-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {ref.snippet && (
                      <pre className="text-xs text-white/60 mt-2 font-mono overflow-x-auto">
                        {ref.snippet}
                      </pre>
                    )}
                  </a>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CodeReference({
  reference,
}: {
  reference: { file: string; lines: string; snippet: string; score?: number };
}) {
  return (
    <div className="glass rounded-lg p-4 border border-white/10 hover:border-[#00E8FF]/50 transition-all cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-[#00E8FF]" />
          <span className="text-white font-semibold text-sm">
            {reference.file.split("/").pop()}
          </span>
        </div>
        {reference.score && (
          <span className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded">
            {(reference.score * 100).toFixed(0)}% match
          </span>
        )}
      </div>
      <div className="text-white/60 text-xs mb-2 font-mono">
        {reference.file}
      </div>
      <div className="text-white/40 text-xs mb-2">Lines: {reference.lines}</div>
      <div className="glass rounded p-2 mt-2">
        <pre className="text-xs text-white/80 font-mono overflow-x-auto whitespace-pre-wrap">
          {reference.snippet}
        </pre>
      </div>
    </div>
  );
}
