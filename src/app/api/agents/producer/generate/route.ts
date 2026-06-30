import { streamObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { ProducerOutputSchema } from "@/lib/schemas";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { topic, webContext } = await req.json();
    
    const promptPath = path.join(process.cwd(), "src/app/api/agents/producer/prompt.md");
    let systemPrompt = await fs.readFile(promptPath, "utf-8");

    const result = await streamObject({
      model: defaultModel,
      schema: ProducerOutputSchema,
      mode: "json", // Local models need this to bypass tool-call mode
      system: systemPrompt,
      prompt: `TOPIC TO PRODUCE CONTENT FOR:\n${JSON.stringify(topic, null, 2)}\n\n--- FRESH REAL-WORLD CONTEXT ---\n${webContext}\n\nGenerate the complete content bundle according to the schema based on this fresh context.`,
      temperature: 0.5, 
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error("Producer Generate Error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
