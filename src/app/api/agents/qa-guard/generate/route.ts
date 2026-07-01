import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { defaultModel } from "@/lib/llm-client";
import { QAGuardOutputSchema } from "@/lib/schemas";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { bundle, topic } = await req.json();

    const briefPath = path.join(process.cwd(), "src/lib/brand-brief.md");
    const brandBrief = await fs.readFile(briefPath, "utf-8");

    const promptPath = path.join(process.cwd(), "src/app/api/agents/qa-guard/prompt.md");
    const basePrompt = await fs.readFile(promptPath, "utf-8");

    const systemPrompt = `${basePrompt}\n\n<brand_brief>\n${brandBrief}\n</brand_brief>`;

    // ==========================================
    // DETERMINISTIC SAFETY CHECKS (FAST-FAIL)
    // ==========================================
    // Instead of wasting LLM tokens and latency, we can use deterministic regex
    // to instantly catch obvious violations (competitors, forbidden hype words).
    const bundleString = JSON.stringify(bundle).toLowerCase();
    
    const forbiddenPhrases = [
      "check out!", "try us now!", "amazing!", "i recommend", "guaranteed leads",
      "airbnb", "vrbo", "booking.com", "expedia", "zillow", "apartments.com", "craigslist", "facebook groups",
      "start syncing", "automatic sync", "real-time sync"
    ];

    const foundForbidden = forbiddenPhrases.filter(phrase => bundleString.includes(phrase));

    if (foundForbidden.length > 0) {
      // Fast-fail: Return a deterministically flagged response without calling the LLM
      return NextResponse.json({
        evaluation: {
          score: 1,
          checks: {
            helps_first: true, // We don't know, default true
            no_excessive_hype: !foundForbidden.some(f => ["amazing!", "check out!", "try us now!"].includes(f)),
            compliance_rule_followed: true,
            tone_matches_platform: true,
            no_forbidden_phrases: false, // Deterministically failed
            cta_approved: true,
            allspaces_mention_natural: true
          },
          is_flagged: true,
          flag_reasons: [
            `DETERMINISTIC CHECK FAILED: The content contains strictly forbidden phrases or competitor names: ${foundForbidden.join(", ")}`
          ],
          rewrite_suggestions: `Remove the following forbidden phrases immediately: ${foundForbidden.join(", ")}`
        }
      });
    }

    const { object } = await generateObject({
      model: defaultModel,
      schema: QAGuardOutputSchema,
      system: systemPrompt,
      prompt: `TOPIC CONTEXT:\n${JSON.stringify(topic, null, 2)}\n\nCONTENT BUNDLE TO EVALUATE:\n${JSON.stringify(bundle, null, 2)}\n\nEvaluate the content bundle according to the Brand Brief. Be flexible with how the score is represented (decimals/whole) internally but output a valid number for the schema.\n\nCRITICAL RULE: If ANY check inside the 'checks' object is false, you MUST set 'is_flagged' to true.`,
      temperature: 0.0,
    });

    // Safety override: if the LLM hallucinated a false negative, force it to true.
    const hasFailedCheck = Object.values(object.checks).some(val => val === false);
    if (hasFailedCheck && !object.is_flagged) {
      object.is_flagged = true;
    }

    return NextResponse.json({ evaluation: object });
  } catch (error: any) {
    console.error("QA Guard Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
