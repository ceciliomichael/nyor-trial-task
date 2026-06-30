"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Globe, FileText, CheckCircle2, PenTool, Play, MessageSquare, Type, Image as ImageIcon } from "lucide-react";
import { useProducer } from "@/hooks/use-producer";

export function ProducerView() {
  const router = useRouter();
  const { topic, phase, urls, scrapedUrls, bundle, error } = useProducer();

  const proceedToQA = () => {
    // Save the bundle for QA guard
    if (bundle) {
      localStorage.setItem("nyor_content_bundle", JSON.stringify(bundle));
    }
    router.push("/qa-guard");
  };

  if (!topic && phase === "INITIALIZING") {
    return <div className="p-20 text-center animate-pulse">Loading...</div>;
  }

  return (
    <div className="w-full max-w-[1200px] animate-fade-in-up pb-20">
      {/* Header */}
      <div className="mb-12">
        <div className="flex items-center gap-3 text-[var(--color-accent)] font-bold tracking-widest uppercase text-xs mb-4">
          <span>Agent 2</span>
          <span className="w-8 h-[2px] bg-[var(--color-accent)]"></span>
          <span>Producer</span>
        </div>
        <h1 className="text-[clamp(32px,5vw,56px)] leading-[1] font-black tracking-tight text-[var(--color-ink)] mb-4">
          Generating Asset Bundle
        </h1>
        {topic && (
          <div className="text-[17px] text-black/60 bg-[var(--color-panel)] p-4 border-l-4 border-[var(--color-accent)] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span><strong>Topic:</strong> {topic.topic_name}</span>
            <span className="text-xs uppercase font-bold tracking-widest bg-black/10 px-3 py-1 self-start sm:self-auto">
              {topic.target_icp}
            </span>
          </div>
        )}
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 bg-red-50 border-2 border-red-200 shadow-sm text-red-600">
          <p className="font-bold text-lg mb-2">API Connection Failed</p>
          <p className="text-sm">{error}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          
          {/* Generation Visualization */}
          {(phase.startsWith("GENERATING") || phase === "DONE") && (
            <div className="flex flex-col gap-6 animate-fade-in-up">
              <div className="flex items-center justify-between border-b-2 border-black/10 pb-4 mb-2">
                <h2 className="font-bold text-xl flex items-center gap-2">
                  {phase === "GENERATING_SOCIAL" ? (
                    <><Loader2 size={20} className="animate-spin text-[var(--color-accent)]" /> Writing Social Assets...</>
                  ) : phase === "GENERATING_VIDEO" ? (
                    <><Loader2 size={20} className="animate-spin text-red-600" /> Writing Video Scripts...</>
                  ) : phase === "GENERATING_BLOG" ? (
                    <><Loader2 size={20} className="animate-spin text-green-600" /> Writing SEO Blog Outline...</>
                  ) : (
                    <><PenTool size={20} className="text-[var(--color-ink)]" /> Content Bundle Ready</>
                  )}
                </h2>
                {phase === "DONE" && (
                  <span className="text-sm font-bold text-green-600 flex items-center gap-1 bg-green-50 px-3 py-1">
                    <CheckCircle2 size={16} /> JSON Validated
                  </span>
                )}
              </div>

              {/* BUNDLE GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* LinkedIn Post */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
                    <MessageSquare size={16} /> LinkedIn Post
                  </div>
                  <p className="text-[15px] text-black/80 leading-relaxed whitespace-pre-line min-h-[100px]">
                    {bundle?.linkedin_post || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                  </p>
                </div>

                {/* Video Scripts */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
                    <Play size={16} /> Video Scripts
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-bold text-black/50 block mb-1">15s TikTok/Reels</span>
                      <p className="text-sm text-black/80 italic leading-relaxed">
                        {bundle?.video_script_15s || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-black/50 block mb-1">90s Deep Dive</span>
                      <p className="text-sm text-black/80 italic leading-relaxed">
                        {bundle?.video_script_90s || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                      </p>
                    </div>
                  </div>
                </div>

                {/* YouTube Script (FULL) */}
                <div className="col-span-1 lg:col-span-2 p-6 bg-[var(--color-panel)] border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
                    <Play size={16} /> Full YouTube Script
                  </div>
                  <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line">
                    {bundle?.youtube_script || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                  </p>
                </div>

                {/* SEO & Blog */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--color-accent)]">
                    <Type size={16} /> SEO Blog Outline
                  </div>
                  <h3 className="font-bold text-lg leading-tight">
                    {bundle?.seo_headline || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                  </h3>
                  <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line">
                    {bundle?.blog_outline || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                  </p>
                </div>

                {/* Meta & Assets */}
                <div className="p-6 bg-[var(--color-panel)] border-2 border-black/10 shadow-sm flex flex-col gap-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-600 block mb-3 flex items-center gap-2">
                      <MessageSquare size={16} /> Reddit Post
                    </span>
                    <p className="text-[15px] text-black/80 leading-relaxed whitespace-pre-line bg-white p-4 border border-black/10">
                      {bundle?.reddit_post || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                    </p>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Short Captions
                    </span>
                    <ul className="list-disc pl-5 space-y-2 text-sm text-black/80">
                      {bundle?.short_captions ? bundle.short_captions.map((cap: string, i: number) => (
                        <li key={i}>{cap}</li>
                      )) : <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                    </ul>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Claims Used
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {bundle?.claims_used ? bundle.claims_used.map((claim: string, i: number) => (
                        <span key={i} className="text-xs font-bold bg-green-100 text-green-800 px-2 py-1">{claim}</span>
                      )) : <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Approved CTA Used
                    </span>
                    <div className="font-bold text-[var(--color-ink)] p-3 bg-white border border-black/10">
                      {bundle?.chosen_cta || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Universal Hook
                    </span>
                    <p className="text-lg font-black leading-tight italic">
                      "{bundle?.hook || <span className="text-black/20 animate-pulse">Waiting for LLM...</span>}"
                    </p>
                  </div>
                </div>

              </div>

              {phase === "DONE" && (
                <button
                  onClick={proceedToQA}
                  className="mt-8 self-end bg-[var(--color-ink)] text-white px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:brightness-110 active:scale-95 animate-fade-in-up"
                >
                  Send to QA Guard
                  <ArrowRight size={20} />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
