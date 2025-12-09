"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/lib/contexts/AuthContext";

/**
 * User profile menu dropdown component
 */
export function UserMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  if (!user) {
    return (
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center">
        <User className="w-5 h-5 text-white" />
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-white/5 transition-all"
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

      {showUserMenu && (
        <div className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-lg border border-white/10 shadow-xl overflow-hidden z-50">
          <div className="p-4 border-b border-white/10">
            <p className="text-white font-semibold text-sm">{user.name}</p>
            <p className="text-white/60 text-xs truncate">{user.email}</p>
          </div>
          <div className="p-2">
            <Link
              href="/settings"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-white hover:bg-white/5 transition-all"
              onClick={() => setShowUserMenu(false)}
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm">Settings</span>
            </Link>
            <button
              onClick={async () => {
                await logout();
                setShowUserMenu(false);
                router.push("/");
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
