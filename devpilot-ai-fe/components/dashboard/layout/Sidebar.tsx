"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Code,
  GitBranch,
  MessageSquare,
  FolderKanban,
  Settings,
  MessageCircle,
  FileText,
} from "lucide-react";
import { NavIcon } from "./NavIcon";

/**
 * Sidebar navigation component
 */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-20 glass-strong border-r border-white/10 flex flex-col items-center py-6">
      <Link href="/">
        <NavIcon icon={<Home />} label="Home" active={pathname === "/"} />
      </Link>
      <Link href="/dashboard">
        <NavIcon
          icon={<Code />}
          label="Generate Architecture"
          active={pathname === "/dashboard"}
        />
      </Link>
      {/* <Link href="/chat">
        <NavIcon icon={<MessageCircle />} label="Chat" active={pathname === "/chat"} />
      </Link> */}
      <Link href="/repo-analyzer">
        <NavIcon
          icon={<GitBranch />}
          label="Repo Analyzer"
          active={pathname === "/repo-analyzer"}
        />
      </Link>
      <Link href="/rag-qa">
        <NavIcon
          icon={<MessageSquare />}
          label="RAG Q&A"
          active={pathname === "/rag-qa"}
        />
      </Link>
      <Link href="/documentation">
        <NavIcon
          icon={<FileText />}
          label="Documentation"
          active={pathname === "/documentation"}
        />
      </Link>
      {/* <NavIcon icon={<FolderKanban />} label="Projects" /> */}
      {/* <div className="mt-auto">
        <Link href="/settings">
          <NavIcon icon={<Settings />} label="Settings" active={pathname === "/settings"} />
        </Link>
      </div> */}
    </aside>
  );
}
