"use client";

import { useState, useRef, useEffect } from "react";
import {
  FileText,
  CheckSquare,
  ClipboardList,
  ChevronDown,
  ArrowUp,
  X,
  Sparkles,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DocumentationType } from "@/lib/api/documentation";

interface DocumentationPromptProps {
  projectId?: string;
  setProjectId?: (id: string) => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  docType: DocumentationType;
  setDocType: (type: DocumentationType) => void;
  options: {
    includeDiagrams: boolean;
    includeUseCases: boolean;
    includeWorkflows: boolean;
    includeTechStack: boolean;
    includeSecurity?: boolean;
    includeDeployment?: boolean;
    includeAPI?: boolean;
    includeTroubleshooting?: boolean;
    includeContributing?: boolean;
  };
  setOptions: (options: any) => void;
  onGenerate: () => void;
  loading: boolean;
  error: string | null;
}

const DOCUMENTATION_TYPES = [
  {
    id: "COMPREHENSIVE",
    label: "Comprehensive",
    description: "Complete documentation with all sections",
  },
  {
    id: "QUICK_START", // Mapping to closest existing type or treating as custom for now
    label: "Quick Start",
    description: "Getting started guide only",
  },
  {
    id: "API_REFERENCE",
    label: "API Reference",
    description: "Endpoints and code examples",
  },
  {
    id: "CUSTOM", // Placeholder for custom
    label: "Custom",
    description: "Choose your own sections",
  },
];

const QUICK_TEMPLATES = [
  {
    title: "E-commerce Platform",
    text: "A comprehensive e-commerce platform with microservices architecture. Includes user authentication, product catalog, shopping cart, order management, and payment processing services. Key features: Searching and filtering products, secure checkout, order tracking, and admin dashboard.",
  },
  {
    title: "REST API Service",
    text: "A scalable RESTful API service built with Node.js and Express. Features include JWT authentication, rate limiting, request validation using Zod, and PostgreSQL database integration. Provides endpoints for user management and resource CRUD operations.",
  },
  {
    title: "Mobile App Backend",
    text: "Backend infrastructure for a social networking mobile app. Handles real-time messaging using WebSockets, push notifications, media upload to S3, and user relationship management (followers/following). Uses GraphQL for efficient data fetching.",
  },
  {
    title: "SaaS Dashboard",
    text: "B2B SaaS analytics dashboard. Features include multi-tenant data isolation, interactive charts and graphs, team collaboration tools, and automated reporting. Built with Next.js, React, and serverless functions.",
  },
];

export function DocumentationPrompt({
  prompt,
  setPrompt,
  docType,
  setDocType,
  options,
  setOptions,
  onGenerate,
  loading,
}: DocumentationPromptProps) {
  const [activeModal, setActiveModal] = useState<
    "type" | "sections" | "templates" | null
  >(null);
  const [textareaHeight, setTextareaHeight] = useState("120px");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "120px";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.max(120, scrollHeight)}px`;
    }
  }, [prompt]);

  // Click outside to close modals
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActiveModal(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleTemplateSelect = (text: string) => {
    setPrompt(text);
    setActiveModal(null);
  };

  const toggleOption = (key: string) => {
    setOptions({ ...options, [key]: !options[key as keyof typeof options] });
  };

  const getActiveTypeLabel = () => {
    const type = DOCUMENTATION_TYPES.find((t) => t.id === docType);
    return type ? type.label : "Comprehensive";
  };

  // Sections mapping to match UI request with existing state
  const SECTIONS_LIST = [
    { key: "includeDiagrams", label: "Architecture Overview" }, // Mapping Diagram -> Architecture roughly
    { key: "includeAPI", label: "API Documentation" },
    { key: "includeUseCases", label: "Setup & Installation" }, // Using existing keys for now, assuming BE handles logic
    { key: "includeDeployment", label: "Deployment Guide" },
    { key: "includeTroubleshooting", label: "Troubleshooting" },
    { key: "includeContributing", label: "Contributing Guidelines" },
    { key: "includeSecurity", label: "Security Best Practices" },
  ];

  return (
    <div
      className="min-h-[80vh] flex flex-col items-center justify-center p-4 relative"
      ref={containerRef}
    >
      {/* Header Section */}
      <div className="w-full max-w-[1200px] mb-8 relative text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
          <span className="mr-3 text-[#00E8FF]">✨</span>
          Generate Documentation
        </h1>
        <p className="text-white/60 text-lg font-light">
          Create comprehensive documentation for your project
        </p>
      </div>

      {/* Main Input Area */}
      <div className="w-full max-w-[800px] relative glass-strong rounded-xl border border-white/10 shadow-2xl transition-all focus-within:border-[#00E8FF]/50 focus-within:shadow-neon-cyan/20">
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your system... (e.g., A microservices e-commerce platform with authentication, catalog, orders, and payments)"
          className="w-full bg-transparent text-white placeholder:text-white/30 p-6 text-lg resize-none outline-none min-h-[120px] max-h-[500px]"
          style={{ height: textareaHeight }}
          disabled={loading}
        />

        <div className="absolute bottom-4 right-6 text-xs text-white/30 font-mono">
          {prompt.length} / 2000
        </div>

        {/* Bottom Toolbar */}
        <div className="flex items-center justify-between px-4 pb-4 mt-2">
          {/* Left Tools */}
          <div className="flex items-center gap-2 relative">
            <ToolButton
              icon={<FileText size={18} />}
              label="Doc Type"
              active={activeModal === "type"}
              onClick={() =>
                setActiveModal(activeModal === "type" ? null : "type")
              }
            />
            <ToolButton
              icon={<CheckSquare size={18} />}
              label="Sections"
              active={activeModal === "sections"}
              onClick={() =>
                setActiveModal(activeModal === "sections" ? null : "sections")
              }
            />
            <ToolButton
              icon={<ClipboardList size={18} />}
              label="Templates"
              active={activeModal === "templates"}
              onClick={() =>
                setActiveModal(activeModal === "templates" ? null : "templates")
              }
            />

            {/* Modals */}
            <AnimatePresence>
              {activeModal === "type" && (
                <Popover
                  title="Documentation Type"
                  onClose={() => setActiveModal(null)}
                >
                  <div className="space-y-1">
                    {DOCUMENTATION_TYPES.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => {
                          setDocType(type.id as DocumentationType);
                          setActiveModal(null);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between group transition-colors ${
                          docType === type.id
                            ? "bg-[#00E8FF]/10 border border-[#00E8FF]/30"
                            : "hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              docType === type.id
                                ? "text-[#00E8FF]"
                                : "text-white/80"
                            }`}
                          >
                            {type.label}
                          </div>
                          <div className="text-xs text-white/50">
                            {type.description}
                          </div>
                        </div>
                        {docType === type.id && (
                          <div className="w-2 h-2 rounded-full bg-[#00E8FF] shadow-[0_0_8px_rgba(0,232,255,0.8)]" />
                        )}
                      </button>
                    ))}
                  </div>
                </Popover>
              )}

              {activeModal === "sections" && (
                <Popover
                  title="Include Sections"
                  onClose={() => setActiveModal(null)}
                >
                  <div className="space-y-1">
                    {SECTIONS_LIST.map((section) => (
                      <label
                        key={section.key}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors group"
                      >
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                            options[section.key as keyof typeof options]
                              ? "bg-[#00E8FF]/20 border-[#00E8FF] shadow-[0_0_8px_rgba(0,232,255,0.3)]"
                              : "border-white/20 group-hover:border-white/40 bg-white/5"
                          }`}
                        >
                          {options[section.key as keyof typeof options] && (
                            <CheckSquare size={12} className="text-[#00E8FF]" />
                          )}
                        </div>
                        <span className="text-sm text-white/80">
                          {section.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </Popover>
              )}

              {activeModal === "templates" && (
                <Popover
                  title="Quick Templates"
                  onClose={() => setActiveModal(null)}
                  width="w-80"
                >
                  <div className="grid gap-2">
                    {QUICK_TEMPLATES.map((tpl, i) => (
                      <button
                        key={i}
                        onClick={() => handleTemplateSelect(tpl.text)}
                        className="text-left p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 group"
                      >
                        <div className="text-sm font-medium text-[#00E8FF] mb-1 group-hover:text-[#52efff]">
                          {tpl.title}
                        </div>
                        <div className="text-xs text-white/60 line-clamp-2">
                          {tpl.text}
                        </div>
                      </button>
                    ))}
                  </div>
                </Popover>
              )}
            </AnimatePresence>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onGenerate}
              disabled={!prompt.trim() || loading}
              className={`
                flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300
                ${
                  !prompt.trim() || loading
                    ? "bg-white/10 text-white/30 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#00E8FF] to-[#0099FF] text-white shadow-[0_0_20px_rgba(0,232,255,0.4)] hover:shadow-[0_0_30px_rgba(0,232,255,0.6)] hover:scale-105"
                }
              `}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <ArrowUp size={20} strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components

function ToolButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="relative group">
      <button
        onClick={onClick}
        className={`
          w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-200
          ${
            active
              ? "bg-[#00E8FF]/20 text-[#00E8FF] border border-[#00E8FF]/30"
              : "text-white/60 hover:bg-white/10 hover:text-white border border-transparent"
          }
        `}
      >
        {icon}
      </button>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 glass-strong border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg backdrop-blur-md">
        {label}
      </div>
    </div>
  );
}

function Popover({
  children,
  title,
  onClose,
  width = "w-64",
}: {
  children: React.ReactNode;
  title: string;
  onClose: () => void;
  width?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className={`absolute bottom-full left-0 mb-3 ${width} glass-strong border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 backdrop-blur-xl`}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">
          {title}
        </h3>
        <button
          onClick={onClose}
          className="text-white/40 hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
      <div className="p-2 max-h-[300px] overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </motion.div>
  );
}
