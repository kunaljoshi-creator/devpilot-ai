"use client";

import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useSidebar } from "@/lib/contexts/SidebarContext";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { sidebarWidth } = useSidebar();

  return (
    <div className="min-h-screen bg-[#0A0E27] overflow-x-hidden">
      <Sidebar />
      <main
        className="min-h-screen overflow-y-auto overflow-x-hidden transition-all duration-300 ease-in-out"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        {children}
      </main>
    </div>
  );
}

