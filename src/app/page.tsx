import { Sparkles } from "lucide-react";
import { ThemeForm } from "@/components/theme-form";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col justify-center px-6 py-24 mx-auto max-w-screen-xl w-full min-h-screen">
      <div className="w-full max-w-[800px] animate-fade-in-up">
        {/* Label */}
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-[var(--color-ink)] text-white px-3 py-1.5 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
            <Sparkles size={14} />
            AI Content Pipeline
          </div>
          <span className="text-sm font-bold tracking-widest uppercase text-black/40">
            AllSpaces
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-[clamp(40px,7vw,88px)] leading-[0.95] font-black tracking-[-0.03em] mb-8 text-[var(--color-ink)]">
          Generate <span className="text-[var(--color-accent)]">compliant assets</span> at scale.
        </h1>
        
        <p className="text-[17px] leading-[1.65] text-black/70 max-w-[600px] mb-12">
          This 3-agent pipeline researches real pain points, produces high-converting content bundles, and ruthlessly guards against compliance failures. Enter your theme below to start the engine.
        </p>

        {/* Input Form extracted to client component */}
        <ThemeForm />
      </div>
    </main>
  );
}
