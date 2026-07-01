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
      schema: ProducerFullBundleSchema.partial(),
      mode: "json", // Local models need this to bypass tool-call mode
      system: systemPrompt,
      prompt: `THE QA GUARD HAS REJECTED SPECIFIC PARTS OF YOUR PREVIOUS CONTENT BUNDLE.

--- ORIGINAL TOPIC ---
${JSON.stringify(topic, null, 2)}

--- PREVIOUS BUNDLE ---
${JSON.stringify(bundle, null, 2)}

--- QA GUARD REJECTION REASONS & FEEDBACK ---
${JSON.stringify(qaFeedback, null, 2)}

INSTRUCTION: You must rewrite ONLY the specific assets that were flagged in the QA Guard's feedback. Do not repeat the same mistakes. Ensure all phrasing strictly complies with the Brand Brief. Do NOT output assets that were already correct.

<strict_brand_enforcement>
NEVER USE COMPETITOR NAMES (e.g. Airbnb, Vrbo, Booking.com, Zillow, Craigslist, Facebook groups, Peerspace). Instead, ALWAYS use the SAFE ALTERNATIVE: "other sites", "legacy platforms", or "multiple dashboards". NEVER assert that a unified management dashboard currently exists; it is a goal we are "building toward". DO NOT PARAPHRASE THE CTA. You must copy and paste the exact string of the chosen CTA word-for-word into the end of your content.
</strict_brand_enforcement>`,
      temperature: 0.5,
    });

    return NextResponse.json({ asset: object });
  } catch (error: any) {
    console.error("Producer Fix Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
