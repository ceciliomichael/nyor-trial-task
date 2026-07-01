"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Search, CheckCircle2, Loader2, Globe, FileText, Bot } from "lucide-react";
import { useResearch } from "@/hooks/use-research";
import { TopicCard, Topic } from "@/components/topic-card";

export function ResearcherView() {
  const router = useRouter();
  const { theme, phase, urls, activeUrlIndex, topics, error } = useResearch();

  const proceedToProducer = () => {
    if (topics.length > 0) {
      localStorage.setItem("nyor_top_topic", JSON.stringify(topics[0]));
    }
    router.push("/producer");
  };

  return (
    <div className="w-full max-w-[1200px] animate-fade-in-up pb-20">
      {/* Header */}
      <div className="mb-12">
        <div className="flex items-center gap-3 text-[var(--color-accent)] font-bold tracking-widest uppercase text-xs mb-4">
          <span>Agent 1</span>
          <span className="w-8 h-[2px] bg-[var(--color-accent)]"></span>
          <span>Researcher</span>
        </div>
        <h1 className="text-[clamp(32px,5vw,56px)] leading-[1] font-black tracking-tight text-[var(--color-ink)] mb-4">
          Mining ICP Pain Points
        </h1>
        <p className="text-[17px] text-black/60 bg-[var(--color-panel)] p-4 border-l-4 border-[var(--color-ink)] shadow-sm">
          <strong>Theme:</strong> "{theme}"
        </p>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 bg-red-50 border-2 border-red-200 shadow-sm text-red-600">
          <p className="font-bold text-lg mb-2">API Connection Failed</p>
          <p className="text-sm">{error}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          
          <div className="flex items-center justify-between border-b-2 border-black/10 pb-4 mb-2">
            <h2 className="font-bold text-xl flex items-center gap-2">
              {phase === "SEARCHING" ? (
                <><Loader2 size={20} className="animate-spin text-[var(--color-accent)]" /> Gathering 10 sources via Tavily...</>
              ) : phase === "PROCESSING" ? (
                <><Bot size={20} className="animate-pulse text-[var(--color-accent)]" /> Synthesizing Topics 1-by-1...</>
              ) : (
                <><CheckCircle2 size={20} className="text-green-600" /> 10 Grounded Topics Extracted</>
              )}
            </h2>
          </div>

          {/* Grid of Transforming Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {urls.map((u, i) => {
              const topic = topics[i];
              const isActive = activeUrlIndex === i;
              
              // If the AI is done generating this topic, render the final card
              if (topic) {
                return <TopicCard key={i} topic={topic as any} isTopRanked={i === 0} />;
              }
              
              // Otherwise, render the pending/active placeholder
              return (
                <div key={i} className={`p-6 border-2 flex flex-col justify-center items-center text-center min-h-[300px] transition-all duration-300 ${isActive ? 'border-[var(--color-accent)] bg-white shadow-md scale-[1.02]' : 'border-black/5 bg-black/[0.02]'}`}>
                  {isActive ? (
                    <>
                      <Loader2 size={32} className="animate-spin text-[var(--color-accent)] mb-4" />
                      <h3 className="font-black text-lg mb-2 text-[var(--color-ink)]">Scraping & Synthesizing</h3>
                      <p className="text-xs font-semibold text-black/50 truncate w-full max-w-[250px]">{u.url}</p>
                    </>
                  ) : (
                    <>
                      <FileText size={32} className="text-black/10 mb-4" />
                      <h3 className="font-bold text-black/30 mb-2">Queued for Agent</h3>
                      <p className="text-xs font-semibold text-black/20 truncate w-full max-w-[250px]">{u.url}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {phase === "DONE" && topics.length > 0 && (
            <button
              onClick={proceedToProducer}
              className="mt-8 self-end bg-[var(--color-ink)] text-white px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:brightness-110 active:scale-95 animate-fade-in-up"
            >
              Pass Top Topic to Agent 2
              <ArrowRight size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
