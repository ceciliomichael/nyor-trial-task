import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { theme } = await req.json();
    if (!theme) return NextResponse.json({ error: "Content theme is required" }, { status: 400 });

    const tavilyKey = process.env.TAVILY_API_KEY;
    if (!tavilyKey) throw new Error("TAVILY_API_KEY is not configured in .env");

    const { tavily } = await import("@tavily/core");
    const tvly = tavily({ apiKey: tavilyKey });
    
    const response = await tvly.search(theme + " landlord property manager pain points problems", {
      searchDepth: "advanced",
      maxResults: 10,
      timeRange: "year", // Limits search results to the past year (2025-2026)
      includeDomains: ["reddit.com", "biggerpockets.com", "quora.com"], // Forces real discussion sources
    });

    const urls = response.results.map((r: any) => ({ url: r.url, title: r.title, snippet: r.content }));
    
    return NextResponse.json({ urls });
  } catch (error: any) {
    console.error("Search Error:", error);
    return NextResponse.json({ error: error.message || "Failed to search" }, { status: 500 });
  }
}
