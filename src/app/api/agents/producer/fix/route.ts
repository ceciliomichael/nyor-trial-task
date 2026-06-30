import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { ProducerFullBundleSchema } from "@/lib/schemas";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { bundle, topic, qaFeedback } = await req.json();

    const promptPath = path.join(process.cwd(), "src/app/api/agents/producer/prompt.md");
    let basePrompt = await fs.readFile(promptPath, "utf-8");

    const briefPath = path.join(process.cwd(), "src/lib/brand-brief.md");
    const brandBrief = await fs.readFile(briefPath, "utf-8");
    
    let systemPrompt = `${basePrompt}\n\n--- ALLSPACES BRAND BRIEF ---\n${brandBrief}`;

    const { object } = await generateObject({
      model: defaultModel,
      schema: ProducerFullBundleSchema,
      mode: "json", // Local models need this to bypass tool-call mode
      system: systemPrompt,
      prompt: `THE QA GUARD HAS REJECTED YOUR PREVIOUS CONTENT BUNDLE.

--- ORIGINAL TOPIC ---
${JSON.stringify(topic, null, 2)}

--- PREVIOUS BUNDLE ---
${JSON.stringify(bundle, null, 2)}

--- QA GUARD REJECTION REASONS & FEEDBACK ---
${JSON.stringify(qaFeedback, null, 2)}

INSTRUCTION: You must rewrite the entire bundle to perfectly address the QA Guard's feedback. Do not repeat the same mistakes. Ensure all phrasing strictly complies with the Brand Brief.

CRITICAL: DO NOT output nested JSON objects inside the string fields. Write the content as raw, human-readable text using markdown, newlines, and bullet points. Never output stringified JSON.

🚨 STRICT BRAND ENFORCEMENT WARNING 🚨
1. NEVER USE COMPETITOR NAMES (e.g. Airbnb, Vrbo, Booking.com). Replace them with generic terms like "legacy platforms" or "other listing sites".
2. NEVER assert that a unified management dashboard currently exists or that "everything lives on one dashboard" today. You must explicitly phrase all management features as a future goal: "We are building toward..." 
3. ONLY assert listing and discovery features as currently live (e.g., "List any space free on AllSpaces").
4. USE EXACTLY ONE APPROVED CTA per piece. DO NOT PARAPHRASE THE CTA. You must copy and paste the exact string of the chosen CTA (e.g., "It's free to list at AllSpaces.com") word-for-word into the end of your content.`,
    });

    return NextResponse.json({ asset: object });
  } catch (error: any) {
    console.error("Producer Fix Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
