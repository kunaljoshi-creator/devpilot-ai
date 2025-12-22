"use client";

import { useState, useRef, useEffect } from "react";
import {
  ClipboardList,
  ArrowUp,
  X,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ArchitectureComponent } from "@/lib/api/architecture";

interface PromptModeProps {
  prompt: string;
  setPrompt: (s: string) => void;
  onGenerate: () => void;
  loading: boolean;
  error: string | null;
  selectedComponents: Set<ArchitectureComponent>;
  setSelectedComponents: (components: Set<ArchitectureComponent>) => void;
}

const ARCHITECTURE_TEMPLATES = [
  {
    title: "E-commerce Microservices Platform",
    text: "Design a production-ready microservices e-commerce platform that handles 100K+ daily active users. Requirements: User authentication service with JWT and refresh tokens, product catalog service with search and filtering (Elasticsearch), shopping cart service with Redis caching, order management service with event-driven architecture, payment processing service with Stripe integration, notification service for order updates, and admin dashboard. Must support horizontal scaling, handle peak traffic during sales events, include inventory management, order tracking, and recommendation engine. Use Node.js/TypeScript for services, PostgreSQL for transactional data, MongoDB for product catalog, Redis for caching, RabbitMQ for async messaging, and Docker/Kubernetes for deployment.",
  },
  {
    title: "RESTful API Backend Service",
    text: "Build a scalable RESTful API backend service using Node.js 20.x with Express and TypeScript. Requirements: JWT-based authentication with refresh token rotation, role-based access control (RBAC), rate limiting (100 req/min per user), request validation with Zod, PostgreSQL 16.x database with connection pooling, Redis caching layer for frequently accessed data, comprehensive error handling, API versioning (v1, v2), OpenAPI/Swagger documentation, logging with Winston, and monitoring with Prometheus. Must support CRUD operations for multiple resources, file upload to S3, background job processing, and email notifications. Deploy using Docker containers with health checks and auto-scaling capabilities.",
  },
  {
    title: "Real-time Social Media Backend",
    text: "Create a high-performance backend infrastructure for a social networking mobile app with 1M+ users. Requirements: Real-time messaging using WebSocket connections with Socket.io, push notifications via FCM/APNS, media upload and processing (images/videos) to AWS S3 with CloudFront CDN, user relationship management (followers/following) with graph database capabilities, feed generation algorithm, GraphQL API for efficient data fetching, PostgreSQL for user data, MongoDB for posts and comments, Redis for real-time presence and caching, message queue (Kafka) for event streaming, and Elasticsearch for content search. Must handle 10K+ concurrent WebSocket connections, support horizontal scaling, and include analytics pipeline.",
  },
  {
    title: "Multi-tenant SaaS Analytics Platform",
    text: "Design a B2B SaaS analytics dashboard platform with multi-tenant architecture supporting 1000+ organizations. Requirements: Complete tenant isolation at database level (separate schemas), interactive charts and graphs with real-time data updates, team collaboration features with role-based permissions, automated report generation and scheduling, data ingestion pipeline from multiple sources (APIs, webhooks, file uploads), time-series database (TimescaleDB) for metrics storage, Redis for dashboard caching, Next.js 14 with App Router for frontend, serverless functions for background processing, Stripe integration for billing, audit logging for compliance, and data export capabilities. Must support white-labeling, custom dashboards per tenant, and API access for integrations.",
  },
  {
    title: "Event-Driven Microservices System",
    text: "Architect an event-driven microservices system for a logistics and delivery management platform. Requirements: Order service, driver service, tracking service, notification service, payment service, and analytics service. Use event sourcing with Apache Kafka for event streaming, CQRS pattern for read/write separation, PostgreSQL for transactional data, MongoDB for document storage, Redis for real-time tracking cache, WebSocket for live location updates, message queue for async processing, API Gateway (Kong) for routing and authentication, service mesh (Istio) for inter-service communication, distributed tracing with Jaeger, and centralized logging with ELK stack. Must handle 50K+ orders per day, support real-time tracking, include fraud detection, and provide analytics dashboard.",
  },
  {
    title: "Serverless Content Management System",
    text: "Build a serverless CMS platform using AWS Lambda, API Gateway, and DynamoDB. Requirements: Content creation and editing interface, version control for content, media library with image optimization, role-based access control, workflow approval system, multi-language support, SEO optimization features, headless API for content delivery, CDN integration (CloudFront), scheduled publishing, content search with Algolia, and analytics integration. Use Next.js for admin panel, AWS Lambda for serverless functions, DynamoDB for content storage, S3 for media files, CloudFront for global distribution, and Step Functions for workflow orchestration. Must support 10K+ content pieces, handle concurrent editing, and provide REST and GraphQL APIs.",
  },
];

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
  const [activeModal, setActiveModal] = useState<"templates" | null>(null);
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

  return (
    <div
      className="min-h-[80vh] flex flex-col items-center justify-center p-4 relative"
      ref={containerRef}
    >
      {/* Header Section */}
      <div className="w-full max-w-[1200px] mb-8 relative text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
          <span className="mr-3 text-[#00E8FF]">✨</span>
          Generate Architecture
        </h1>
        <p className="text-white/60 text-lg font-light">
          Describe your system and let AI build the complete architecture
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="w-full max-w-[800px] mb-6 glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
          <Info className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Main Input Area */}
      <div className="w-full max-w-[800px] relative glass-strong rounded-xl border border-white/10 shadow-2xl transition-all focus-within:border-[#00E8FF]/50 focus-within:shadow-neon-cyan/20">
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your system... (e.g., Build a microservices e-commerce platform with user authentication, product catalog, order management, and payment processing...)"
          className="w-full bg-transparent text-white placeholder:text-white/30 p-6 text-lg resize-none outline-none min-h-[120px] max-h-[500px]"
          style={{ height: textareaHeight }}
          disabled={loading}
        />

        <div className="absolute bottom-4 right-6 text-xs text-white/30 font-mono">
          {prompt.length} / 2000
        </div>

        {/* Info Message */}
        <div className="px-6 pt-2 pb-2">
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <Info size={16} className="text-[#00E8FF]/60 flex-shrink-0" />
            <span>
              System Architecture will be generated first, then you can choose
              which components to generate next.
            </span>
          </div>
        </div>

        {/* Bottom Toolbar */}
        <div className="flex items-center justify-between px-4 pb-4 mt-2">
          {/* Left Tools */}
          <div className="flex items-center gap-2 relative">
            <ToolButton
              icon={<ClipboardList size={18} />}
              label="Templates"
              active={activeModal === "templates"}
              onClick={() =>
                setActiveModal(
                  activeModal === "templates" ? null : "templates"
                )
              }
            />

            {/* Modals */}
            <AnimatePresence>
              {activeModal === "templates" && (
                <Popover
                  title="Quick Templates"
                  onClose={() => setActiveModal(null)}
                  width="w-80"
                >
                  <div className="grid gap-2">
                    {ARCHITECTURE_TEMPLATES.map((tpl, i) => (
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
