"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export function ThemeForm() {
  const router = useRouter();
  const [theme, setTheme] = useState(
    "One listing, everywhere — landlords and PMs tired of juggling multiple listing sites"
  );
  const [isHovered, setIsHovered] = useState(false);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme.trim()) return;
    
    localStorage.setItem("nyor_theme", theme);
    router.push("/researcher");
  };

  return (
    <form onSubmit={handleStart} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <label htmlFor="theme" className="text-[13px] font-bold uppercase tracking-widest text-[var(--color-ink)]">
          Content Theme
        </label>
        <textarea
          id="theme"
          rows={3}
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="w-full bg-[var(--color-panel)] border-2 border-black/10 focus:border-[var(--color-accent)] outline-none p-5 text-[17px] transition-colors resize-none shadow-[0_4px_14px_rgba(0,0,0,0.03)]"
          placeholder="Enter your content theme..."
        />
      </div>

      <button
        type="submit"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="self-start bg-[var(--color-accent)] text-white px-8 py-5 font-bold text-[17px] flex items-center gap-3 transition-transform hover:brightness-110 active:scale-95"
      >
        Start Engine
        <ArrowRight 
          size={20} 
          className={`transition-transform duration-300 ${isHovered ? "translate-x-1" : ""}`} 
        />
      </button>
    </form>
  );
}
