import { NextResponse } from "next/server";
import { streamObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { ProducerFullBundleSchema } from "@/lib/schemas";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { topic, webContext, assetType } = await req.json();
    
    const promptPath = path.join(process.cwd(), "src/app/api/agents/producer/prompt.md");
    let basePrompt = await fs.readFile(promptPath, "utf-8");

    const briefPath = path.join(process.cwd(), "src/lib/brand-brief.md");
    const brandBrief = await fs.readFile(briefPath, "utf-8");
    
    let systemPrompt = `${basePrompt}\n\n--- ALLSPACES BRAND BRIEF ---\n${brandBrief}`;

    const schema = ProducerFullBundleSchema;
    const instruction = "Generate the full Content Bundle (Social Media assets, Video Scripts, and SEO Blog Outline).";

    // 1. Scrape the specific source URL so the LLM has real context, not just generic brand info
    let deepContext = "No specific source URL provided.";
    if (topic.source_url) {
      try {
        const tavilyKey = process.env.TAVILY_API_KEY;
        if (tavilyKey) {
          const { tavily } = await import("@tavily/core");
          const tvly = tavily({ apiKey: tavilyKey });
          const extractRes = await tvly.extract([topic.source_url]);
          if (extractRes.results && extractRes.results.length > 0) {
             const raw = extractRes.results[0].rawContent || "";
             deepContext = raw.substring(0, 3000); // Limit to 3000 chars
          }
        }
      } catch (e) {
        console.warn("Failed to extract source_url for Agent 2:", e);
      }
    }

    const result = await streamObject({
      model: defaultModel,
      schema,
      mode: "json", // Local models need this to bypass tool-call mode
      system: systemPrompt,
      prompt: `TOPIC CONTEXT:\n${JSON.stringify(topic, null, 2)}\n\nDEEP CONTEXT (URL SCRAPED):\n${deepContext}\n\nINSTRUCTION: ${instruction}\n\n<strict_brand_enforcement>\nNEVER USE COMPETITOR NAMES (e.g. Airbnb, Vrbo, Booking.com, Zillow, Craigslist, Facebook groups, Peerspace). Instead, ALWAYS use the SAFE ALTERNATIVE: "other sites", "legacy platforms", or "multiple dashboards". NEVER assert that a unified management dashboard currently exists; it is a goal we are "building toward". DO NOT PARAPHRASE THE CTA. You must copy and paste the exact string of the chosen CTA word-for-word into the end of your content.\n</strict_brand_enforcement>`,
      temperature: 0.5,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error("Producer Generate Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
