"use client";

import { useState, useEffect, useRef } from "react";
import { Topic } from "@/components/topic-card";

export function useProducer() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const hasRun = useRef(false);
  
  // UI states
  const [phase, setPhase] = useState<"INITIALIZING" | "SEARCHING" | "SCRAPING" | "GENERATING_BUNDLE" | "DONE">("INITIALIZING");
  const [urls, setUrls] = useState<{url: string, title: string}[]>([]);
  const [scrapedUrls, setScrapedUrls] = useState<string[]>([]);
  const [bundle, setBundle] = useState<any>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const rawTopic = localStorage.getItem("nyor_top_topic");
    if (!rawTopic) {
      setError("No topic found from Agent 1. Please go back and run Agent 1 first.");
      return;
    }
    
    const parsedTopic: Topic = JSON.parse(rawTopic);
    setTopic(parsedTopic);
    
    const runPipeline = async () => {
      try {
        const webContext = localStorage.getItem("nyor_web_context") || "No external context provided.";

        // 3. Generate Phase (Single Shot)
        setPhase("GENERATING_BUNDLE" as any);
        
        const genRes = await fetch("/api/agents/producer/generate-asset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: parsedTopic })
        });
        
        if (!genRes.ok) throw new Error("Agent 2 failed to generate the bundle.");
        
        const data = await genRes.json();
        setBundle(data.asset);
        
        setPhase("DONE");
      } catch (err: any) {
        setError(err.message);
      }
    };

    runPipeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { topic, phase, urls, scrapedUrls, bundle, error };
}
