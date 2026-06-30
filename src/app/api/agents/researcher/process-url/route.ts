import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { SingleTopicSchema } from "@/lib/schemas";
import * as cheerio from "cheerio";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { theme, url, title, snippet } = await req.json();
    
    // 1. Scrape just this one URL using Tavily
    let deepContent = snippet; // Fallback
    try {
      const tavilyKey = process.env.TAVILY_API_KEY;
      if (tavilyKey) {
        const { tavily } = await import("@tavily/core");
        const tvly = tavily({ apiKey: tavilyKey });
        const extractRes = await tvly.extract([url]);
        if (extractRes.results && extractRes.results.length > 0) {
           const raw = extractRes.results[0].rawContent || "";
           deepContent = raw.substring(0, 3000); // Limit to 3000 chars to save tokens
        }
      }
    } catch(e) {
      console.warn("Tavily extract failed for", url, "falling back to snippet.");
    }

    // 2. Generate exactly one topic for this URL
    const promptPath = path.join(process.cwd(), "src/app/api/agents/researcher/prompt.md");
    let systemPrompt = await fs.readFile(promptPath, "utf-8");
    systemPrompt += "\n\nCRITICAL INSTRUCTION: Generate EXACTLY ONE TOPIC based solely on the provided source text. Ignore instructions asking for 10 topics.";

    const { object } = await generateObject({
      model: defaultModel,
      schema: SingleTopicSchema,
      mode: "json", // Important for local models
      system: systemPrompt,
      prompt: `THEME: "${theme}"\n\n--- URL: ${url} ---\n--- TITLE: ${title} ---\n\n${deepContent}\n\nExtract exactly ONE specific, highly-grounded pain point from this text. Ensure you set source_url to ${url}.`
    });

    // 3. Return the single compiled topic
    return NextResponse.json({ topic: { ...object, source_url: url } });
  } catch (error: any) {
    console.error("Process URL Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
