import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { ProducerSocialSchema, ProducerVideoSchema, ProducerBlogSchema } from "@/lib/schemas";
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

    let schema;
    let instruction = "";
    
    if (assetType === "social") {
      schema = ProducerSocialSchema;
      instruction = "Generate the Social Media assets (LinkedIn, Reddit, Captions, Hook, CTA).";
    } else if (assetType === "video") {
      schema = ProducerVideoSchema;
      instruction = "Generate the Video Scripts (15s, 90s, and full YouTube script).";
    } else if (assetType === "blog") {
      schema = ProducerBlogSchema;
      instruction = "Generate the SEO Blog Outline and Headline.";
    } else {
      throw new Error("Invalid assetType");
    }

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

    const { object } = await generateObject({
      model: defaultModel,
      schema,
      mode: "json", // Local models need this to bypass tool-call mode
      system: systemPrompt,
      prompt: `TOPIC TO PRODUCE CONTENT FOR:\n${JSON.stringify(topic, null, 2)}\n\n--- ORIGINAL SOURCE CONTEXT (For grounding/inspiration) ---\n${deepContext}\n\n${instruction}\n\nCRITICAL: DO NOT output nested JSON objects inside the string fields. Write the content as raw, human-readable text using markdown, newlines, and bullet points. Never output stringified JSON. Ensure strict adherence to the brand brief and schema.

🚨 STRICT BRAND ENFORCEMENT WARNING 🚨
1. NEVER USE COMPETITOR NAMES (e.g. Airbnb, Vrbo, Booking.com). Replace them with generic terms like "legacy platforms" or "other listing sites".
2. NEVER assert that a unified management dashboard currently exists or that "everything lives on one dashboard" today. You must explicitly phrase all management features as a future goal: "We are building toward..." 
3. ONLY assert listing and discovery features as currently live (e.g., "List any space free on AllSpaces").
4. USE EXACTLY ONE APPROVED CTA per piece. DO NOT PARAPHRASE THE CTA. You must copy and paste the exact string of the chosen CTA (e.g., "It's free to list at AllSpaces.com") word-for-word into the end of your content.`,
    });

    return NextResponse.json({ asset: object });
  } catch (error: any) {
    console.error("Producer Generate Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
