"use client";

import { useState, useEffect, useRef } from "react";
import { Topic } from "@/components/topic-card";

export function useProducer() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const hasRun = useRef(false);
  
  // UI states
  const [phase, setPhase] = useState<"INITIALIZING" | "SEARCHING" | "SCRAPING" | "GENERATING_SOCIAL" | "GENERATING_VIDEO" | "GENERATING_BLOG" | "DONE">("INITIALIZING");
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

        // 3. Generate Phase (Sequential)
        const assetTypes = [
          { type: "social", phase: "GENERATING_SOCIAL" },
          { type: "video", phase: "GENERATING_VIDEO" },
          { type: "blog", phase: "GENERATING_BLOG" }
        ] as const;

        let compiledBundle = {};

        for (const step of assetTypes) {
          setPhase(step.phase as any);
          const genRes = await fetch("/api/agents/producer/generate-asset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic: parsedTopic, assetType: step.type })
          });
          
          if (genRes.ok) {
            const data = await genRes.json();
            compiledBundle = { ...compiledBundle, ...data.asset };
            setBundle({ ...compiledBundle }); // Update UI sequentially
          }
        }
        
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
