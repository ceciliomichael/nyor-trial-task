"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Globe, FileText, CheckCircle2, PenTool, Play, MessageSquare, Type, Image as ImageIcon } from "lucide-react";
import { useProducer } from "@/hooks/use-producer";

export function ProducerView() {
  const router = useRouter();
  const { topic, phase, urls, scrapedUrls, bundle, error } = useProducer();

  const isDone = (key: string) => {
    if (phase === "DONE" && bundle) return true;
    const keys = [
      "hook", "linkedin_post", "reddit_post", "short_captions", 
      "claims_used", "chosen_cta", "video_script_15s", 
      "video_script_90s", "youtube_script", "seo_headline", "blog_outline"
    ];
    const idx = keys.indexOf(key);
    if (idx === keys.length - 1) return phase === "DONE";
    return !!bundle && (bundle as any)[key] !== undefined && (bundle as any)[keys[idx + 1]] !== undefined;
  };

  const isGenerating = (key: string) => {
    if (phase === "DONE") return false;
    const keys = [
      "hook", "linkedin_post", "reddit_post", "short_captions", 
      "claims_used", "chosen_cta", "video_script_15s", 
      "video_script_90s", "youtube_script", "seo_headline", "blog_outline"
    ];
    const idx = keys.indexOf(key);
    const currentExists = bundle && (bundle as any)[key] !== undefined;
    if (idx === keys.length - 1) return currentExists;
    const nextExists = bundle && (bundle as any)[keys[idx + 1]] !== undefined;
    return currentExists && !nextExists;
  };

  const renderState = (key: string, whiteText = false) => {
    if (isGenerating(key)) {
      return (
        <span className={`animate-pulse flex items-center gap-2 font-bold ${whiteText ? 'text-white/80' : 'text-[var(--color-accent)]'}`}>
          <Loader2 size={16} className="animate-spin" /> Generating...
        </span>
      );
    }
    return <span className={`${whiteText ? 'text-white/40' : 'text-black/20'}`}>Waiting for LLM...</span>;
  };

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
                  {phase === "GENERATING_BUNDLE" ? (
                    <><Loader2 size={20} className="animate-spin text-[var(--color-accent)]" /> Generating Full Content Bundle...</>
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

                {/* Universal Hook (Full Width Featured) */}
                <div className="col-span-1 lg:col-span-2 p-6 bg-[var(--color-accent)] text-white shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80">
                    <Type size={16} /> Campaign Universal Hook
                  </div>
                  <div className="text-2xl lg:text-3xl font-black leading-tight min-h-[40px]">
                    {isDone("hook") ? `"${bundle?.hook}"` : renderState("hook", true)}
                  </div>
                </div>
                
                {/* LinkedIn Post */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
                    <MessageSquare size={16} /> LinkedIn Post
                  </div>
                  <div className="text-[15px] text-black/80 leading-relaxed whitespace-pre-line min-h-[100px]">
                    {isDone("linkedin_post") ? bundle?.linkedin_post : renderState("linkedin_post")}
                  </div>
                </div>

                {/* Video Scripts */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
                    <Play size={16} /> Video Scripts
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-bold text-black/50 block mb-1">15s TikTok/Reels</span>
                      <div className="text-sm text-black/80 italic leading-relaxed min-h-[40px]">
                        {isDone("video_script_15s") ? bundle?.video_script_15s : renderState("video_script_15s")}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-black/50 block mb-1">90s Deep Dive</span>
                      <div className="text-sm text-black/80 italic leading-relaxed min-h-[40px]">
                        {isDone("video_script_90s") ? bundle?.video_script_90s : renderState("video_script_90s")}
                      </div>
                    </div>
                  </div>
                </div>

                {/* YouTube Script (FULL) */}
                <div className="col-span-1 lg:col-span-2 p-6 bg-[var(--color-panel)] border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-600">
                    <Play size={16} /> Full YouTube Script
                  </div>
                  <div className="text-sm text-black/80 leading-relaxed whitespace-pre-line min-h-[60px]">
                    {isDone("youtube_script") ? bundle?.youtube_script : renderState("youtube_script")}
                  </div>
                </div>

                {/* SEO & Blog */}
                <div className="p-6 bg-white border-2 border-black/10 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--color-accent)]">
                    <Type size={16} /> SEO Blog Outline
                  </div>
                  <h3 className="font-bold text-lg leading-tight min-h-[28px]">
                    {isDone("seo_headline") ? bundle?.seo_headline : renderState("seo_headline")}
                  </h3>
                  <div className="text-sm text-black/80 leading-relaxed whitespace-pre-line min-h-[60px]">
                    {isDone("blog_outline") ? bundle?.blog_outline : renderState("blog_outline")}
                  </div>
                </div>

                {/* Meta & Assets */}
                <div className="p-6 bg-[var(--color-panel)] border-2 border-black/10 shadow-sm flex flex-col gap-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-orange-600 block mb-3 flex items-center gap-2">
                      <MessageSquare size={16} /> Reddit Post
                    </span>
                    <div className="text-[15px] text-black/80 leading-relaxed whitespace-pre-line bg-white p-4 border border-black/10 min-h-[80px]">
                      {isDone("reddit_post") ? bundle?.reddit_post : renderState("reddit_post")}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Short Captions
                    </span>
                    <ul className="list-disc pl-5 space-y-2 text-sm text-black/80 min-h-[40px]">
                      {isDone("short_captions") ? bundle?.short_captions?.map((cap: any, i: number) => (
                        <li key={i}>{cap}</li>
                      )) : renderState("short_captions")}
                    </ul>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Claims Used
                    </span>
                    <div className="flex flex-wrap gap-2 min-h-[24px]">
                      {isDone("claims_used") ? bundle?.claims_used?.map((claim: any, i: number) => (
                        <span key={i} className="text-xs font-bold bg-green-100 text-green-800 px-2 py-1">{claim}</span>
                      )) : renderState("claims_used")}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-black/50 block mb-3">
                      Approved CTA Used
                    </span>
                    <div className="font-bold text-[var(--color-ink)] p-3 bg-white border border-black/10 min-h-[48px]">
                      {isDone("chosen_cta") ? bundle?.chosen_cta : renderState("chosen_cta")}
                    </div>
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
