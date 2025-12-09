"use client";

import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Code,
  GitBranch,
  MessageSquare,
  User,
  LogOut,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";

export default function LandingPage() {
  const [prompt, setPrompt] = useState("");
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleGenerate = () => {
    if (prompt.trim()) {
      router.push(`/dashboard?prompt=${encodeURIComponent(prompt)}`);
    } else {
      router.push("/dashboard");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0E27] via-[#131629] to-[#1A1F3A]">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 glass-strong border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#9D6CFF] to-[#00E8FF] rounded-lg flex items-center justify-center">
              <Code className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">DevPilot AI</span>
          </div>

          {/* User Profile or Sign In */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 px-4 py-2 glass rounded-lg hover:bg-white/10 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="w-full h-full rounded-full"
                    />
                  ) : (
                    <User className="w-4 h-4 text-white" />
                  )}
                </div>
                <span className="text-white text-sm font-medium hidden md:block">
                  {user.name}
                </span>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-lg border border-white/10 shadow-xl overflow-hidden">
                  <div className="p-4 border-b border-white/10">
                    <p className="text-white font-semibold text-sm">
                      {user.name}
                    </p>
                    <p className="text-white/60 text-xs truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-2">
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-white hover:bg-white/5 transition-all"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Code className="w-4 h-4" />
                      <span className="text-sm">Dashboard</span>
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-white hover:bg-white/5 transition-all"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Settings className="w-4 h-4" />
                      <span className="text-sm">Settings</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-5 py-2 glass rounded-lg text-white hover:bg-white/10 transition-all text-sm md:text-base"
            >
              Sign In
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-28 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Badge */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#9D6CFF]/20 border border-[#9D6CFF]/30 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#9D6CFF] animate-sparkle" />
              <span className="text-xs text-white/90">
                Powered by Gemini 2.5 Flash
              </span>
            </div>
          </div>

          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-5 gradient-text-animated leading-tight px-4">
              Build full software systems
              <br />
              with one prompt.
            </h1>
            <p className="text-lg md:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed px-4">
              DevPilot AI generates architecture, backend code, diagrams, and
              analyzes GitHub repos with RAG-powered intelligence.
            </p>
          </div>

          {/* Prompt Box */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-[#00E8FF]/20 to-[#9D6CFF]/20 rounded-2xl blur-xl"></div>
              <div className="relative glass-strong rounded-2xl p-5 border border-white/10">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Describe your system architecture... (e.g., Build a microservices e-commerce platform)"
                      className="w-full bg-transparent text-white placeholder:text-white/40 text-base md:text-lg outline-none"
                    />
                  </div>
                  <button
                    onClick={handleGenerate}
                    className="px-6 md:px-8 py-2.5 md:py-3 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all flex items-center gap-2 hover:scale-105 ripple text-sm md:text-base"
                  >
                    Generate
                    <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex justify-center gap-3 md:gap-4 mb-16">
            <Link
              href="/dashboard"
              className="px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-105 ripple text-sm md:text-base"
            >
              Build Now
            </Link>
            <Link
              href="/dashboard?demo=true"
              className="px-6 md:px-8 py-3 md:py-4 border-2 border-[#9D6CFF]/50 rounded-xl text-white font-semibold hover:border-[#9D6CFF] hover:bg-[#9D6CFF]/10 transition-all hover:scale-105 ripple text-sm md:text-base"
            >
              Try Demo
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-5 md:gap-6 max-w-6xl mx-auto">
            <FeatureCard
              icon={<Code className="w-5 h-5 md:w-6 md:h-6" />}
              title="Architecture Generation"
              description="Generate complete system architectures, API routes, and database schemas from natural language."
              color="cyan"
            />
            <FeatureCard
              icon={<GitBranch className="w-5 h-5 md:w-6 md:h-6" />}
              title="Repo Intelligence"
              description="Analyze GitHub repositories, detect code smells, and get AI-powered insights on your codebase."
              color="purple"
            />
            <FeatureCard
              icon={<MessageSquare className="w-5 h-5 md:w-6 md:h-6" />}
              title="Code Automation"
              description="Ask questions about your code with RAG-powered Q&A. Get instant answers with file references."
              color="cyan"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "cyan" | "purple";
}) {
  const colorClass =
    color === "cyan"
      ? "border-[#00E8FF]/30 hover:border-[#00E8FF]"
      : "border-[#9D6CFF]/30 hover:border-[#9D6CFF]";
  const glowClass =
    color === "cyan" ? "hover:shadow-neon-cyan" : "hover:shadow-neon-purple";
  const iconColor = color === "cyan" ? "text-[#00E8FF]" : "text-[#9D6CFF]";
  const iconBg =
    color === "cyan"
      ? "from-[#00E8FF]/20 to-[#00E8FF]/10"
      : "from-[#9D6CFF]/20 to-[#9D6CFF]/10";

  return (
    <div
      className={`glass rounded-2xl p-5 md:p-6 border ${colorClass} transition-all hover:scale-105 ${glowClass} cursor-pointer`}
    >
      <div
        className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${iconBg} flex items-center justify-center mb-3 md:mb-4 ${iconColor}`}
      >
        {icon}
      </div>
      <h3 className="text-lg md:text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sm md:text-base text-white/60 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
