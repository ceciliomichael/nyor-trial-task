import { streamObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { ResearcherOutputSchema } from "@/lib/schemas";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { theme, urls } = await req.json();
    
    // 1. Extract all URLs at once via Tavily
    const tavilyKey = process.env.TAVILY_API_KEY;
    if (!tavilyKey) throw new Error("TAVILY_API_KEY is not configured in .env");

    const { tavily } = await import("@tavily/core");
    const tvly = tavily({ apiKey: tavilyKey });
    
    const urlList = urls.map((u: any) => u.url);
    const extractRes = await tvly.extract(urlList);
    
    let webContext = "";
    if (extractRes.results) {
      for (const res of extractRes.results) {
        webContext += `--- URL: ${res.url} ---\nContent: ${(res.rawContent || "").substring(0, 2000)}...\n\n`;
      }
    }

    // 2. Stream the 10 ranked topics
    const promptPath = path.join(process.cwd(), "src/app/api/agents/researcher/prompt.md");
    const basePrompt = await fs.readFile(promptPath, "utf-8");

    const briefPath = path.join(process.cwd(), "src/lib/brand-brief.md");
    const brandBrief = await fs.readFile(briefPath, "utf-8");
    
    const systemPrompt = `${basePrompt}\n\n--- ALLSPACES BRAND BRIEF ---\n${brandBrief}`;

    const result = await streamObject({
      model: defaultModel,
      schema: ResearcherOutputSchema,
      mode: "json", // Important for local models
      system: systemPrompt,
      prompt: `THEME: "${theme}"\n\n--- REAL WORLD CONTEXT (10 LIVE WEB PAGES) ---\n${webContext}\n\nBased on the 10 web pages above, extract and rank 10 grounded topics. You MUST return exactly the JSON object requested.\n\n<strict_brand_enforcement>\nNEVER USE COMPETITOR NAMES (e.g. Airbnb, Vrbo, Booking.com, Zillow, Peerspace) in your topic_name, target_icp, or topic_description. If a source URL mentions them, generalize them as "legacy platforms" or "other listing sites".\n</strict_brand_enforcement>`,
      temperature: 0.7, 
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error("Generate Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
