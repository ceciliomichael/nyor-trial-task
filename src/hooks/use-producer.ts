"use client";

import { useState, useEffect, useRef } from "react";
import { Topic } from "@/components/topic-card";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { ProducerFullBundleSchema } from "@/lib/schemas";

export function useProducer() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const hasRun = useRef(false);
  
  // UI states
  const [phase, setPhase] = useState<"INITIALIZING" | "SEARCHING" | "SCRAPING" | "GENERATING_BUNDLE" | "DONE">("INITIALIZING");
  const [urls, setUrls] = useState<{url: string, title: string}[]>([]);
  const [scrapedUrls, setScrapedUrls] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { object, submit } = useObject({
    api: "/api/agents/producer/generate-asset",
    schema: ProducerFullBundleSchema,
    onFinish: (data) => {
      setPhase("DONE");
    },
    onError: (err) => {
      setError(err.message);
    }
  });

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
        setPhase("GENERATING_BUNDLE" as any);
        submit({ topic: parsedTopic });
      } catch (err: any) {
        setError(err.message);
      }
    };

    runPipeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { topic, phase, urls, scrapedUrls, bundle: object, error };
}
