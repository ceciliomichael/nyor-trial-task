"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck, Loader2, RefreshCcw, FileText } from "lucide-react";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="text-sm font-bold bg-black/5 hover:bg-black/10 px-3 py-1 rounded w-[80px] flex items-center justify-center gap-1 transition-colors">
      {copied ? <CheckCircle2 size={14} className="text-green-600" /> : null}
      {copied ? <span className="text-green-700">Copied</span> : "Copy"}
    </button>
  );
}

export default function QAGuardPage() {
// ... existing code ...
  const [isEvaluating, setIsEvaluating] = useState(true);
  const [result, setResult] = useState<any>(null);

  const [isFixing, setIsFixing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const runQA = async () => {
    setIsEvaluating(true);
    try {
      const rawBundle = localStorage.getItem("nyor_content_bundle");
      const rawTopic = localStorage.getItem("nyor_top_topic");
      
      if (!rawBundle || !rawTopic) {
        throw new Error("Missing content bundle or topic context.");
      }

      const bundle = JSON.parse(rawBundle);
      const topic = JSON.parse(rawTopic);

      const res = await fetch("/api/agents/qa-guard/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle, topic })
      });

      if (!res.ok) throw new Error("QA Guard API failed.");

      const data = await res.json();
      
      const checks = [
        { name: "Helps First", passed: data.evaluation.checks.helps_first },
        { name: "No Excessive Hype", passed: data.evaluation.checks.no_excessive_hype },
        { name: "Compliance Followed", passed: data.evaluation.checks.compliance_rule_followed },
        { name: "Tone Matches Platform", passed: data.evaluation.checks.tone_matches_platform },
        { name: "No Forbidden Phrases", passed: data.evaluation.checks.no_forbidden_phrases },
        { name: "CTA Approved", passed: data.evaluation.checks.cta_approved },
        { name: "Natural Mention", passed: data.evaluation.checks.allspaces_mention_natural }
      ];

      setResult({ ...data.evaluation, checks });
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
    }
  };

  useEffect(() => {
    runQA();
  }, []);

  const handleFixIt = async () => {
    setIsFixing(true);
    try {
      const rawBundle = localStorage.getItem("nyor_content_bundle");
      const rawTopic = localStorage.getItem("nyor_top_topic");
      const bundle = JSON.parse(rawBundle!);
      const topic = JSON.parse(rawTopic!);
      const qaFeedback = {
        flag_reasons: result.flag_reasons,
        rewrite_suggestions: result.rewrite_suggestions
      };

      const res = await fetch("/api/agents/producer/fix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle, topic, qaFeedback })
      });

      if (!res.ok) throw new Error("Fix API failed.");

      const data = await res.json();
      // Merge the surgically fixed assets back into the original bundle
      const fixedBundle = { ...bundle, ...data.asset };
      localStorage.setItem("nyor_content_bundle", JSON.stringify(fixedBundle));
      
      // Re-evaluate the new bundle
      runQA();
    } catch (e) {
      console.error(e);
    } finally {
      setIsFixing(false);
    }
  };

  const handleDownloadJSON = () => {
    const bundle = localStorage.getItem("nyor_content_bundle");
    if (!bundle) return;
    const blob = new Blob([bundle], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "allspaces_content_bundle.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="flex-1 flex flex-col px-6 py-16 mx-auto max-w-screen-xl w-full min-h-screen">
      <div className="w-full max-w-[1000px] animate-fade-in-up">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 text-[var(--color-accent)] font-bold tracking-widest uppercase text-xs mb-4">
            <span>Agent 3</span>
            <span className="w-8 h-[2px] bg-[var(--color-accent)]"></span>
            <span>QA Guard</span>
          </div>
          <h1 className="text-[clamp(32px,5vw,56px)] leading-[1] font-black tracking-tight text-[var(--color-ink)] mb-4">
            Compliance Validation
          </h1>
          <p className="text-[17px] text-black/60 bg-[var(--color-panel)] p-4 border-l-4 border-[var(--color-ink)] shadow-sm">
            Scanning assets for forbidden phrases, unverifiable claims, and tone alignment...
          </p>
        </div>

        {/* Evaluating State */}
        {isEvaluating ? (
          <div className="flex flex-col items-center justify-center py-20 bg-[var(--color-panel)] border-2 border-black/5 shadow-sm">
            <ShieldAlert size={48} className="animate-pulse text-[var(--color-accent)] mb-6" />
            <p className="font-bold text-[var(--color-ink)] text-lg">Running Deterministic & Semantic Checks...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 animate-fade-in-up">
            
            {result.is_flagged ? (
              <div className="flex flex-col p-6 bg-red-50 border-2 border-red-600 mb-6 gap-4">
                <div className="flex items-center gap-4">
                  <ShieldAlert size={32} className="text-red-700" />
                  <div>
                    <h2 className="text-2xl font-black text-red-900 leading-none mb-1">ASSET REJECTED</h2>
                    <p className="text-red-800 font-bold text-sm">Score: {result.score}/10 — Needs Revision</p>
                  </div>
                </div>
                {result.flag_reasons && result.flag_reasons.length > 0 && (
                  <div className="mt-2 text-sm text-red-900">
                    <strong className="block mb-1">Reasons for Failure:</strong>
                    <ul className="list-disc pl-5 space-y-1">
                      {result.flag_reasons.map((r: string, i: number) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}
                {result.rewrite_suggestions && (
                  <div className="mt-2 p-4 bg-white border border-red-200 text-sm text-black/80 italic">
                    <strong>AI Suggestion:</strong> {result.rewrite_suggestions}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-6 bg-green-50 border-2 border-green-600 mb-6">
                <div className="flex items-center gap-4">
                  <ShieldCheck size={32} className="text-green-700" />
                  <div>
                    <h2 className="text-2xl font-black text-green-900 leading-none mb-1">ASSET PASSED</h2>
                    <p className="text-green-800 font-bold text-sm">Score: {result.score}/10 — Ready for publishing</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {result.checks.map((check: any, idx: number) => (
                <div key={idx} className="bg-white p-4 border-2 border-black/10 shadow-sm flex items-center justify-between">
                  <span className="font-bold text-[15px]">{check.name}</span>
                  {check.passed ? (
                    <span className="text-green-600 bg-green-50 p-1"><CheckCircle2 size={20} /></span>
                  ) : (
                    <span className="text-[var(--color-accent)] bg-red-50 p-1"><ShieldAlert size={20} /></span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 mt-8">
              {result.is_flagged ? (
                <>
                  <button
                    onClick={() => setIsExporting(true)}
                    className="bg-black/10 text-black px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:bg-black/20 active:scale-95"
                  >
                    <FileText size={20} />
                    View Broken Assets
                  </button>
                  <button
                    onClick={handleFixIt}
                    disabled={isFixing}
                    className="bg-[var(--color-accent)] text-white px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isFixing ? <Loader2 size={20} className="animate-spin" /> : <RefreshCcw size={20} />}
                    {isFixing ? "Agent 2 is fixing the bundle..." : "Auto-Fix Issues"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsExporting(true)}
                    className="bg-green-700 text-white px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:bg-green-600 active:scale-95"
                  >
                    <ShieldCheck size={20} />
                    Finish & Export Bundle
                  </button>
                  <button
                    onClick={() => window.location.href = "/"}
                    className="bg-black/10 text-black px-8 py-4 font-bold text-[17px] flex items-center gap-3 transition-transform hover:bg-black/20 active:scale-95"
                  >
                    Run New Pipeline
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* EXPORT / VIEW MODAL */}
      {isExporting && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto p-12">
          <div className="max-w-[800px] mx-auto animate-fade-in-up">
            <div className="flex items-start justify-between mb-12">
              <h1 className={`text-4xl font-black ${result?.is_flagged ? 'text-red-700' : 'text-[var(--color-ink)]'} flex flex-col`}>
                {result?.is_flagged ? (
                  <>
                    <span>Rejected Assets</span>
                    <span className="text-xl text-red-900/60 mt-2">(Review Mode)</span>
                  </>
                ) : (
                  "Final Approved Assets"
                )}
              </h1>
              <div className="flex gap-2">
                <button onClick={handleDownloadJSON} className="px-6 py-2 bg-[var(--color-ink)] text-white font-bold hover:brightness-110 flex items-center gap-2">
                  <FileText size={16} /> Export JSON
                </button>
                <button onClick={() => setIsExporting(false)} className="px-6 py-2 bg-black/10 font-bold hover:bg-black/20">Close</button>
              </div>
            </div>
            
            <div className="space-y-12">
              {/* Note: In a real app we'd parse nyor_content_bundle from localStorage here. For simplicity we can just re-read it */}
              {(() => {
                const bundle = JSON.parse(localStorage.getItem("nyor_content_bundle") || "{}");
                const reasonsText = (result?.flag_reasons?.join(" ") || "").toLowerCase();
                
                const forbiddenWords = [
                  "check out!", "try us now!", "amazing!", "i recommend", "guaranteed leads",
                  "airbnb", "vrbo", "booking.com", "expedia", "zillow", "apartments.com", "craigslist", "facebook groups",
                  "start syncing", "automatic sync", "real-time sync"
                ];

                const hasForbidden = (text: string) => {
                  if (!text) return false;
                  const t = text.toLowerCase();
                  return forbiddenWords.some(w => t.includes(w));
                };

                const isRedditBroken = result?.is_flagged && (reasonsText.includes("reddit") || hasForbidden(bundle.reddit_post));
                const isLinkedInBroken = result?.is_flagged && (reasonsText.includes("linkedin") || hasForbidden(bundle.linkedin_post));
                const isCaptionsBroken = result?.is_flagged && (reasonsText.includes("caption") || hasForbidden(bundle.short_captions?.join(" ")));
                const is15sBroken = result?.is_flagged && (reasonsText.includes("15s") || reasonsText.includes("15-second") || hasForbidden(bundle.video_script_15s));
                const is90sBroken = result?.is_flagged && (reasonsText.includes("90s") || reasonsText.includes("90-second") || hasForbidden(bundle.video_script_90s));
                const isYoutubeBroken = result?.is_flagged && (reasonsText.includes("youtube") || hasForbidden(bundle.youtube_script));
                const isBlogBroken = result?.is_flagged && (reasonsText.includes("blog") || reasonsText.includes("seo") || hasForbidden(bundle.blog_outline));

                const getHighlightClass = (isBroken: boolean) => 
                  isBroken ? "border-l-4 border-red-500 bg-red-50/30 -ml-4 pl-4 py-2" : "";

                return (
                  <>
                    <div className="space-y-4 relative group">
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">Campaign Universal Hook</h2>
                        <CopyButton text={bundle.hook} />
                      </div>
                      <div className="bg-[var(--color-accent)] text-white p-6 text-2xl font-black italic shadow-sm">"{bundle.hook}"</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(isRedditBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          Reddit Post
                          {isRedditBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.reddit_post} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.reddit_post}</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(isLinkedInBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          LinkedIn Post
                          {isLinkedInBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.linkedin_post} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.linkedin_post}</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(isCaptionsBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          Short Captions
                          {isCaptionsBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.short_captions?.join("\n\n")} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">
                        <ul className="list-disc pl-5 space-y-2">
                          {bundle.short_captions?.map((cap: string, i: number) => (
                            <li key={i}>{cap}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(is15sBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          15s Video Script
                          {is15sBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.video_script_15s} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.video_script_15s}</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(is90sBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          90s Video Script
                          {is90sBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.video_script_90s} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.video_script_90s}</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(isYoutubeBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          Full YouTube Script
                          {isYoutubeBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={bundle.youtube_script} />
                      </div>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.youtube_script}</div>
                    </div>

                    <div className={`space-y-4 relative group ${getHighlightClass(isBlogBroken)}`}>
                      <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          SEO Blog Outline
                          {isBlogBroken && <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Flagged</span>}
                        </h2>
                        <CopyButton text={`${bundle.seo_headline}\n\n${bundle.blog_outline}`} />
                      </div>
                      <h3 className="text-xl font-bold mt-2">{bundle.seo_headline}</h3>
                      <div className="bg-[var(--color-panel)] p-6 whitespace-pre-line text-[15px]">{bundle.blog_outline}</div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

import { CheckCircle2 } from "lucide-react"; // Import needed for the map
