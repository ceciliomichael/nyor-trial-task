"use client";

import { useState, useEffect, useRef } from "react";
import { Topic } from "@/components/topic-card";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { ResearcherOutputSchema } from "@/lib/schemas";

export function useResearch() {
  const [theme, setTheme] = useState("");
  const [phase, setPhase] = useState<"SEARCHING" | "PROCESSING" | "DONE">("SEARCHING");
  const hasRun = useRef(false);
  
  const [urls, setUrls] = useState<{url: string, title: string, snippet: string}[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { object, submit } = useObject({
    api: "/api/agents/researcher/generate",
    schema: ResearcherOutputSchema,
    onFinish: (data) => {
      setPhase("DONE");
      localStorage.setItem("nyor_web_context", "Context processed centrally.");
    },
    onError: (err) => {
      setError(err.message);
    }
  });

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const storedTheme = localStorage.getItem("nyor_theme") || "One listing, everywhere...";
    setTheme(storedTheme);
    
    const runPipeline = async () => {
      try {
        setPhase("SEARCHING");
        
        // 1. Search Phase
        const searchRes = await fetch("/api/agents/researcher/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme: storedTheme })
        });
        if (!searchRes.ok) throw new Error("Search API failed.");
        
        const { urls: fetchedUrls } = await searchRes.json();
        setUrls(fetchedUrls);
        
        // 2. Batch Process Phase (Stream 10 Topics at once)
        setPhase("PROCESSING");
        submit({ theme: storedTheme, urls: fetchedUrls });
        
      } catch (err: any) {
        setError(err.message);
      }
    };

    runPipeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const topics = (object?.topics?.filter((t: any) => 
    !!t && 
    !!t.topic_name &&
    !!t.target_icp &&
    !!t.pain_point &&
    !!t.allspaces_solution_angle &&
    t.content_potential !== undefined &&
    t.recommended_formats !== undefined
  ) as unknown as Topic[]) || [];
  
  // Clean and normalize scores, then sort by highest potential
  const sortedTopics = [...topics].sort((a, b) => {
    let scoreA = Number(a.content_potential || 0);
    let scoreB = Number(b.content_potential || 0);
    
    // Normalize logic (same as TopicCard)
    if (scoreA > 0 && scoreA <= 1) scoreA *= 10;
    else if (scoreA > 10) scoreA /= 10;
    
    if (scoreB > 0 && scoreB <= 1) scoreB *= 10;
    else if (scoreB > 10) scoreB /= 10;

    return scoreB - scoreA;
  });
  
  // Assign true ranking based on their sorted position
  const finalTopics = sortedTopics.map((t, idx) => ({ ...t, rank: idx + 1 }));

  return { theme, phase, urls, activeUrlIndex: -1, topics: finalTopics, error };
}
