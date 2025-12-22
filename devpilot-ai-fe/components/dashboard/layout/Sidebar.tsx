"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code,
  GitBranch,
  MessageSquare,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useSidebar } from "@/lib/contexts/SidebarContext";

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  {
    href: "/dashboard",
    icon: <Code size={20} />,
    label: "Generate Architecture",
  },
  {
    href: "/documentation",
    icon: <FileText size={20} />,
    label: "Documentation",
  },
  {
    href: "/repo-analyzer",
    icon: <GitBranch size={20} />,
    label: "Repo Analyzer",
  },
  {
    href: "/knowledge-base",
    icon: <MessageSquare size={20} />,
    label: "Knowledge Base",
  },
];

/**
 * Professional sidebar navigation component with expand/collapse functionality
 */
export function Sidebar() {
  const pathname = usePathname();
  const { isExpanded, setIsExpanded } = useSidebar();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <motion.aside
      initial={false}
      animate={{
        width: isExpanded ? "280px" : "80px",
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen glass-strong border-r border-white/10 flex flex-col overflow-hidden z-50"
      style={{ maxWidth: isExpanded ? "280px" : "80px" }}
    >
      {/* Logo/Brand Section - Fixed at top */}
      <div className="relative flex items-center justify-between p-4 border-b border-white/10 min-h-[80px] max-h-[80px] flex-shrink-0 overflow-x-hidden overflow-y-hidden">
        <Link href="/" className="flex-1 hover:opacity-80 transition-opacity group min-w-0">
          <AnimatePresence mode="wait">
            {isExpanded ? (
              <motion.div
                key="expanded-logo"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 cursor-pointer min-w-0"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center shadow-[0_0_20px_rgba(0,232,255,0.3)] group-hover:shadow-[0_0_30px_rgba(0,232,255,0.5)] transition-shadow flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-white font-bold text-lg leading-tight group-hover:text-[#00E8FF] transition-colors truncate">
                    DevPilot AI
                  </h2>
                  <p className="text-white/50 text-xs group-hover:text-white/70 transition-colors truncate">AI Development Suite</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="collapsed-logo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex justify-center cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center shadow-[0_0_20px_rgba(0,232,255,0.3)] group-hover:shadow-[0_0_30px_rgba(0,232,255,0.5)] transition-shadow flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>

        {/* Expand/Collapse Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full glass-strong border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all z-10 shadow-lg backdrop-blur-sm flex-shrink-0"
          style={{ right: '-12px' }}
          aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          {isExpanded ? (
            <ChevronLeft size={14} />
          ) : (
            <ChevronRight size={14} />
          )}
        </button>
      </div>

      {/* Navigation Items - Scrollable */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 custom-scrollbar min-h-0">
        <div className="space-y-1 w-full">
          {mainNavItems.map((item) => {
            const isActive = pathname === item.href;
            const isHovered = hoveredItem === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredItem(item.href)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <motion.div
                  whileHover={isExpanded ? { x: 4 } : {}}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative flex items-center rounded-xl transition-all duration-200 cursor-pointer group
                    ${
                      isExpanded
                        ? "gap-3 px-3 py-3"
                        : "justify-center px-0 py-3"
                    }
                    ${
                      isActive
                        ? isExpanded
                          ? "bg-gradient-to-r from-[#00E8FF]/20 to-[#9D6CFF]/20 border border-[#00E8FF]/30 shadow-[0_0_15px_rgba(0,232,255,0.2)]"
                          : "bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 border border-[#00E8FF]/30 shadow-[0_0_15px_rgba(0,232,255,0.2)]"
                        : "hover:bg-white/5 border border-transparent"
                    }
                  `}
                >
                  {/* Icon */}
                  <div
                    className={`
                      flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all
                      ${
                        isActive
                          ? "bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] text-white shadow-[0_0_15px_rgba(0,232,255,0.4)]"
                          : "text-white/60 group-hover:text-white group-hover:bg-white/10"
                      }
                    `}
                  >
                    {item.icon}
                  </div>

                  {/* Label */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 min-w-0"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`
                              text-sm font-medium truncate
                              ${
                                isActive
                                  ? "text-white"
                                  : "text-white/70 group-hover:text-white"
                              }
                            `}
                          >
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="ml-2 px-2 py-0.5 rounded-full bg-[#00E8FF]/20 text-[#00E8FF] text-xs font-semibold">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Tooltip for collapsed state */}
                  {!isExpanded && (
                    <div className="absolute left-full ml-4 px-3 py-2 glass-strong rounded-lg text-sm text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl border border-white/10" style={{ willChange: 'opacity' }}>
                      {item.label}
                      <div className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-r-4 border-r-white/10 border-b-4 border-b-transparent" />
                    </div>
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Section - Settings - Fixed at bottom */}
      <div className="border-t border-white/10 p-3 overflow-x-hidden flex-shrink-0">
        <Link href="/settings">
          <motion.div
            whileHover={isExpanded ? { x: 4 } : {}}
            whileTap={{ scale: 0.98 }}
            className={`
              relative flex items-center rounded-xl transition-all duration-200 cursor-pointer group
              ${
                isExpanded
                  ? "gap-3 px-3 py-3"
                  : "justify-center px-0 py-3"
              }
              ${
                pathname === "/settings"
                  ? isExpanded
                    ? "bg-gradient-to-r from-[#00E8FF]/20 to-[#9D6CFF]/20 border border-[#00E8FF]/30"
                    : "bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 border border-[#00E8FF]/30 shadow-[0_0_15px_rgba(0,232,255,0.2)]"
                  : "hover:bg-white/5 border border-transparent"
              }
            `}
          >
            <div
              className={`
                flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all
                ${
                  pathname === "/settings"
                    ? "bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] text-white shadow-[0_0_15px_rgba(0,232,255,0.4)]"
                    : "text-white/60 group-hover:text-white group-hover:bg-white/10"
                }
              `}
            >
              <Settings size={20} />
            </div>
            <AnimatePresence>
              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`
                    text-sm font-medium
                    ${
                      pathname === "/settings"
                        ? "text-white"
                        : "text-white/70 group-hover:text-white"
                    }
                  `}
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </Link>
      </div>
    </motion.aside>
  );
}
