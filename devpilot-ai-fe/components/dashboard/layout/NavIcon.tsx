import Link from "next/link";
import { ReactNode } from "react";

interface NavIconProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  href?: string;
}

/**
 * Navigation icon component with hover tooltip
 */
export function NavIcon({ icon, label, active = false, href }: NavIconProps) {
  const content = (
    <div className="relative group mb-4">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
          active
            ? "bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] text-white shadow-neon-cyan"
            : "glass text-white/60 hover:text-white hover:bg-white/5"
        }`}
      >
        {icon}
      </div>
      <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 px-3 py-1 glass rounded-lg text-sm text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        {label}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
