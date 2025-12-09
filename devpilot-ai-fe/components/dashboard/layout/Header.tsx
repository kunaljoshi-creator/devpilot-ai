import { Moon, Sun, Sparkles } from "lucide-react";
import { UserMenu } from "./UserMenu";

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

/**
 * Dashboard header component with credits, theme toggle, and user menu
 */
export function Header({ darkMode, setDarkMode }: HeaderProps) {
  return (
    <header className="glass-strong border-b border-white/10 px-6 py-4 flex items-center justify-between">
      <h1 className="text-2xl font-bold gradient-text">DevPilot AI</h1>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
          <Sparkles className="w-4 h-4 text-[#00E8FF]" />
          <span className="text-sm text-white">1,234 Credits</span>
        </div>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 glass rounded-lg hover:bg-white/5 transition-all"
        >
          {darkMode ? (
            <Moon className="w-5 h-5 text-white" />
          ) : (
            <Sun className="w-5 h-5 text-white" />
          )}
        </button>
        <UserMenu />
      </div>
    </header>
  );
}
