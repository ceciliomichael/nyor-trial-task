import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    const tavilyKey = process.env.TAVILY_API_KEY;
    if (!tavilyKey) throw new Error("TAVILY_API_KEY is not configured in .env");

    const { tavily } = await import("@tavily/core");
    const tvly = tavily({ apiKey: tavilyKey });

    const response = await tvly.extract([url]);
    
    if (!response.results || response.results.length === 0) {
      throw new Error("Tavily extract failed to return content");
    }

    // Tavily extract returns { results: [{ url, rawContent }] }
    let text = response.results[0].rawContent || "";
    if (text.length > 5000) text = text.substring(0, 5000);

    return NextResponse.json({ content: text });
  } catch (error: any) {
    console.error("Scrape Error:", error);
    return NextResponse.json({ content: "" }); // Fail silently on bad urls so the UI continues
  }
}
